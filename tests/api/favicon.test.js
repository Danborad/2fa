import { describe, it, expect, vi, afterEach } from 'vitest';
import { handleFaviconProxy } from '../../src/api/favicon.js';
import { getBuiltinIconSvg } from '../../src/ui/config/builtinIcons.js';

describe('builtin offline icons and favicon proxy', () => {
	const originalFetch = globalThis.fetch;

	afterEach(() => {
		globalThis.fetch = originalFetch;
		vi.restoreAllMocks();
	});

	it('serves built-in SVG icons immediately without calling external network', async () => {
		const fetchSpy = vi.fn(() => {
			throw new Error('network should not be called for builtin icons');
		});
		globalThis.fetch = fetchSpy;

		const vectorOnlyDomains = new Set(['openai.com', 'x.ai', 'oracle.com', 'cloud.tencent.com', 'huaweicloud.com', 'alibabacloud.com']);
		for (const domain of [
			'google.com',
			'gmail.com',
			'hotmail.com',
			'aws.amazon.com',
			'openai.com',
			'x.ai',
			'github.com',
			'cloudflare.com',
			'oracle.com',
			'cloud.tencent.com',
			'huaweicloud.com',
			'alibabacloud.com',
		]) {
			const res = await handleFaviconProxy(new Request(`http://localhost/api/favicon/${domain}`), {}, domain);
			expect(res.status).toBe(200);
			expect(res.headers.get('Content-Type')).toContain('image/svg+xml');
			expect(res.headers.get('X-Favicon-Source')).toBe('builtin');
			const body = await res.text();
			expect(body).toContain('<svg');
			if (vectorOnlyDomains.has(domain)) {
				expect(body).not.toContain('<text');
			}
		}

		expect(fetchSpy).not.toHaveBeenCalled();
	});

	it('resolves subdomain and family alias icons offline', () => {
		expect(getBuiltinIconSvg('accounts.google.com')).toContain('<svg');
		expect(getBuiltinIconSvg('live.com')).toContain('<svg');
		expect(getBuiltinIconSvg('sub.github.com')).toContain('<svg');
		expect(getBuiltinIconSvg('nonexistent-custom-domain.example')).toBeNull();
	});

	it('reads and writes local KV cache for non-builtin domains', async () => {
		const store = new Map();
		const env = {
			SECRETS_KV: {
				async get(key, type) {
					const raw = store.get(key);
					if (!raw) {
						return null;
					}
					return type === 'json' ? JSON.parse(raw) : raw;
				},
				async put(key, value) {
					store.set(key, value);
				},
			},
		};

		const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4]);
		let fetchCount = 0;
		globalThis.fetch = vi.fn(async (url) => {
			fetchCount++;
			if (String(url).startsWith('https://custom.example/')) {
				return new Response(pngBytes, {
					status: 200,
					headers: { 'Content-Type': 'image/png' },
				});
			}
			return new Response('', { status: 404 });
		});

		const firstRes = await handleFaviconProxy(new Request('http://localhost/api/favicon/custom.example'), env, 'custom.example');
		expect(firstRes.status).toBe(200);
		expect(firstRes.headers.get('X-Favicon-Source')).toBe('Direct-HTTPS');
		expect(new Uint8Array(await firstRes.arrayBuffer())).toEqual(pngBytes);

		const callsAfterFirst = fetchCount;
		const secondRes = await handleFaviconProxy(new Request('http://localhost/api/favicon/custom.example'), env, 'custom.example');
		expect(secondRes.status).toBe(200);
		expect(secondRes.headers.get('X-Favicon-Source')).toBe('cache');
		expect(new Uint8Array(await secondRes.arrayBuffer())).toEqual(pngBytes);
		expect(fetchCount).toBe(callsAfterFirst);
	});
});
