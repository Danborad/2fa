import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createSqliteStorage } from '../server/storage.js';
import { shouldUseSecureCookie, handleFirstTimeSetup, handleLogin, handleLogout } from '../src/utils/auth.js';

describe('SQLite self-hosted storage', () => {
	let tempDir;
	let storage;
	let alarmCalls;

	beforeEach(() => {
		tempDir = mkdtempSync(join(tmpdir(), '2fa-storage-'));
		alarmCalls = [];

		class MockDO {
			constructor(state, env) {
				this.state = state;
				this.env = env;
			}

			async fetch(request) {
				const url = new URL(request.url);
				if (url.pathname === '/ping') {
					return Response.json({ ok: true, id: this.state.id.toString() });
				}
				return new Response('Not found', { status: 404 });
			}

			async alarm() {
				alarmCalls.push(this.state.id.toString());
			}
		}

		storage = createSqliteStorage({
			dataDir: tempDir,
			ObjectClass: MockDO,
			getEnv: () => ({ SECRETS_KV: storage.kv }),
		});
	});

	afterEach(() => {
		storage?.close();
		if (tempDir) {
			rmSync(tempDir, { recursive: true, force: true });
		}
	});

	it('supports KV put/get/getWithMetadata/delete for text, json, arrayBuffer, stream and batch keys', async () => {
		await storage.kv.put('k-text', 'hello');
		await storage.kv.put('k-json', JSON.stringify({ count: 2 }), { metadata: { version: 1 } });
		await storage.kv.put('k-bin', new Uint8Array([1, 2, 3, 4]));
		await storage.kv.put(
			'k-stream',
			new ReadableStream({
				start(controller) {
					controller.enqueue(new TextEncoder().encode('streamed'));
					controller.close();
				},
			}),
		);

		expect(await storage.kv.get('k-text')).toBe('hello');
		expect(await storage.kv.get('k-json', 'json')).toEqual({ count: 2 });
		const bin = await storage.kv.get('k-bin', 'arrayBuffer');
		expect(new Uint8Array(bin)).toEqual(new Uint8Array([1, 2, 3, 4]));

		const streamRes = await storage.kv.get('k-stream', 'stream');
		const streamText = await new Response(streamRes).text();
		expect(streamText).toBe('streamed');

		const withMeta = await storage.kv.getWithMetadata('k-json', { type: 'json' });
		expect(withMeta).toEqual({
			value: { count: 2 },
			metadata: { version: 1 },
			cacheStatus: null,
		});

		const batch = await storage.kv.get(['k-text', 'k-missing']);
		expect(batch.get('k-text')).toBe('hello');
		expect(batch.get('k-missing')).toBeNull();

		const batchMeta = await storage.kv.getWithMetadata(['k-json', 'k-missing'], 'json');
		expect(batchMeta.get('k-json')).toEqual({ value: { count: 2 }, metadata: { version: 1 } });
		expect(batchMeta.get('k-missing')).toEqual({ value: null, metadata: null });

		await storage.kv.delete('k-text');
		expect(await storage.kv.get('k-text')).toBeNull();
	});

	it('filters expired KV entries and supports prefix + cursor pagination in list()', async () => {
		const pastSec = Math.floor(Date.now() / 1000) - 10;
		await storage.kv.put('backup_1', 'a', { metadata: { idx: 1 } });
		await storage.kv.put('backup_2', 'b', { metadata: { idx: 2 } });
		await storage.kv.put('backup_3', 'c', { metadata: { idx: 3 } });
		await storage.kv.put('backup_expired', 'old', { expiration: pastSec });
		await storage.kv.put('other_1', 'x');

		expect(await storage.kv.get('backup_expired')).toBeNull();

		const page1 = await storage.kv.list({ prefix: 'backup_', limit: 2 });
		expect(page1.list_complete).toBe(false);
		expect(page1.keys.map((k) => k.name)).toEqual(['backup_1', 'backup_2']);
		expect(page1.keys[0].metadata).toEqual({ idx: 1 });

		const page2 = await storage.kv.list({ prefix: 'backup_', limit: 2, cursor: page1.cursor });
		expect(page2.list_complete).toBe(true);
		expect(page2.keys.map((k) => k.name)).toEqual(['backup_3']);
	});

	it('preserves Uint8Array, objects, transactions, rollbacks, and alarms in Durable Object storage', async () => {
		const id = storage.durableObjects.idFromName('appearance:v1');
		const stub = storage.durableObjects.get(id);
		const pingRes = await stub.fetch('https://do.internal/ping');
		expect(await pingRes.json()).toEqual({ ok: true, id: id.toString() });

		const doInstance = storage.durableObjects.instances.get(id.toString()).state.storage;
		const bytes = new Uint8Array([10, 20, 30, 255]);
		await doInstance.put({
			'chunk:1': bytes,
			'meta:1': { status: 'ready', count: 3 },
			'meta:2': { status: 'pending', count: 1 },
		});

		const readBytes = await doInstance.get('chunk:1');
		expect(readBytes).toBeInstanceOf(Uint8Array);
		expect(Array.from(readBytes)).toEqual([10, 20, 30, 255]);

		const listed = await doInstance.list({ prefix: 'meta:', reverse: true, limit: 1 });
		expect(Array.from(listed.keys())).toEqual(['meta:2']);

		// Rollback via tx.rollback()
		await doInstance.transaction(async (tx) => {
			await tx.put('meta:1', { status: 'mutated' });
			tx.rollback();
		});
		expect(await doInstance.get('meta:1')).toEqual({ status: 'ready', count: 3 });

		// Rollback via thrown error
		await expect(
			doInstance.transaction(async (tx) => {
				await tx.put('meta:1', { status: 'broken' });
				throw new Error('boom');
			}),
		).rejects.toThrow('boom');
		expect(await doInstance.get('meta:1')).toEqual({ status: 'ready', count: 3 });

		// Alarm trigger
		await doInstance.setAlarm(Date.now() + 30);
		await new Promise((resolve) => setTimeout(resolve, 120));
		expect(alarmCalls).toEqual([id.toString()]);
		expect(await doInstance.getAlarm()).toBeNull();
	});

	it('adjusts Cookie Secure flag based on COOKIE_SECURE and protocol', async () => {
		expect(shouldUseSecureCookie(new Request('http://192.168.31.63:8787/api/login'), {})).toBe(true);
		expect(shouldUseSecureCookie(new Request('http://192.168.31.63:8787/api/login'), { COOKIE_SECURE: 'auto' })).toBe(false);
		expect(shouldUseSecureCookie(new Request('https://2fa.example.com/api/login'), { COOKIE_SECURE: 'auto' })).toBe(true);
		expect(
			shouldUseSecureCookie(
				new Request('http://127.0.0.1:8787/api/login', { headers: { 'X-Forwarded-Proto': 'https' } }),
				{ COOKIE_SECURE: 'auto' },
			),
		).toBe(true);

		const env = { SECRETS_KV: storage.kv, COOKIE_SECURE: 'auto' };
		const setupRes = await handleFirstTimeSetup(
			new Request('http://192.168.31.63:8787/api/setup', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', Host: '192.168.31.63:8787' },
				body: JSON.stringify({ password: 'Str0ng!Password', confirmPassword: 'Str0ng!Password' }),
			}),
			env,
		);
		expect(setupRes.status).toBe(200);
		expect(setupRes.headers.get('Set-Cookie')).not.toContain('Secure');

		const loginHttpsRes = await handleLogin(
			new Request('http://192.168.31.63:8787/api/login', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Host: '2fa.example.com',
					'X-Forwarded-Proto': 'https',
				},
				body: JSON.stringify({ credential: 'Str0ng!Password' }),
			}),
			env,
		);
		expect(loginHttpsRes.status).toBe(200);
		expect(loginHttpsRes.headers.get('Set-Cookie')).toContain('Secure');

		const logoutRes = await handleLogout(
			new Request('http://192.168.31.63:8787/api/logout', {
				method: 'POST',
				headers: {
					Host: '192.168.31.63:8787',
					Origin: 'http://192.168.31.63:8787',
					'X-Requested-With': 'XMLHttpRequest',
				},
			}),
			env,
		);
		expect(logoutRes.status).toBe(200);
		expect(logoutRes.headers.get('Set-Cookie')).not.toContain('Secure');
	});
});
