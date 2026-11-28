import http from 'node:http';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createSqliteStorage } from './storage.js';

const MAX_BODY_BYTES = 50 * 1024 * 1024;
const SHUTDOWN_TIMEOUT_MS = 10000;
const rootDir = fileURLToPath(new URL('../', import.meta.url));

function parseIntEnv(value, fallback) {
	if (value === undefined || value === null || value === '') {
		return fallback;
	}
	const parsed = Number.parseInt(value, 10);
	return Number.isFinite(parsed) ? parsed : fallback;
}

function getHeaderFirstValue(headerValue) {
	if (!headerValue) {
		return '';
	}
	const raw = Array.isArray(headerValue) ? headerValue[0] : headerValue;
	return String(raw).split(',')[0].trim();
}

function normalizeRemoteIp(remoteAddress) {
	if (!remoteAddress) {
		return '';
	}
	return remoteAddress.startsWith('::ffff:') ? remoteAddress.slice(7) : remoteAddress;
}

function resolveRequestProtocol(req) {
	const forwardedProto = getHeaderFirstValue(req.headers['x-forwarded-proto']).toLowerCase();
	if (forwardedProto === 'https' || forwardedProto === 'http') {
		return forwardedProto;
	}
	return req.socket?.encrypted ? 'https' : 'http';
}

function buildWebHeaders(req) {
	const headers = new Headers();
	for (const [key, value] of Object.entries(req.headers)) {
		if (value === undefined) {
			continue;
		}
		if (Array.isArray(value)) {
			for (const item of value) {
				headers.append(key, item);
			}
		} else {
			headers.set(key, String(value));
		}
	}

	if (!headers.has('cf-connecting-ip')) {
		const clientIp =
			getHeaderFirstValue(req.headers['x-forwarded-for']) ||
			getHeaderFirstValue(req.headers['x-real-ip']) ||
			normalizeRemoteIp(req.socket?.remoteAddress);
		if (clientIp) {
			headers.set('CF-Connecting-IP', clientIp);
		}
	}
	return headers;
}

class PayloadTooLargeError extends Error {
	constructor() {
		super('Request body too large');
		this.name = 'PayloadTooLargeError';
	}
}

async function readRequestBody(req, maxBytes = MAX_BODY_BYTES) {
	const chunks = [];
	let total = 0;
	for await (const chunk of req) {
		const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
		total += buf.byteLength;
		if (total > maxBytes) {
			throw new PayloadTooLargeError();
		}
		chunks.push(buf);
	}
	return Buffer.concat(chunks);
}

function stripUpgradeInsecureRequests(cspValue) {
	return cspValue
		.split(';')
		.map((part) => part.trim())
		.filter((part) => part && part.toLowerCase() !== 'upgrade-insecure-requests')
		.join('; ');
}

function writeWebResponse(nodeRes, webRes, { isHttps }) {
	const setCookies = typeof webRes.headers.getSetCookie === 'function' ? webRes.headers.getSetCookie() : [];
	const outHeaders = {};

	for (const [key, value] of webRes.headers.entries()) {
		const lower = key.toLowerCase();
		if (lower === 'set-cookie') {
			continue;
		}
		if (lower === 'content-security-policy' && !isHttps) {
			const stripped = stripUpgradeInsecureRequests(value);
			if (stripped) {
				outHeaders[key] = stripped;
			}
			continue;
		}
		outHeaders[key] = value;
	}

	if (setCookies.length > 0) {
		outHeaders['Set-Cookie'] = setCookies;
	}

	nodeRes.writeHead(webRes.status, webRes.statusText, outHeaders);

	if (!webRes.body) {
		nodeRes.end();
		return;
	}

	const nodeStream = Readable.fromWeb(webRes.body);
	nodeStream.on('error', () => {
		if (!nodeRes.destroyed) {
			nodeRes.destroy();
		}
	});
	nodeStream.pipe(nodeRes);
}

async function loadWorkerModule() {
	const entry = process.env.WORKER_ENTRY ? resolve(process.env.WORKER_ENTRY) : join(rootDir, 'dist/worker.js');
	if (!existsSync(entry)) {
		throw new Error(`Worker bundle not found at ${entry}. Run "npm run build:server" first.`);
	}
	const mod = await import(pathToFileURL(entry).href);
	if (!mod.default || typeof mod.default.fetch !== 'function' || typeof mod.SecretsStore !== 'function') {
		throw new Error(`Invalid worker bundle at ${entry}: missing default.fetch or SecretsStore export.`);
	}
	return mod;
}

export async function startServer() {
	const port = parseIntEnv(process.env.PORT, 8787);
	const host = process.env.HOST || '0.0.0.0';
	const dataDir = resolve(process.env.DATA_DIR || join(rootDir, 'data'));
	const backupCronEnabled = (process.env.BACKUP_CRON_ENABLED || 'true').toLowerCase() !== 'false';
	const backupCronUtcHour = Math.max(0, Math.min(23, parseIntEnv(process.env.BACKUP_CRON_UTC_HOUR, 16)));

	const workerModule = await loadWorkerModule();
	const worker = workerModule.default;

	const env = {};
	const storage = createSqliteStorage({
		dataDir,
		ObjectClass: workerModule.SecretsStore,
		getEnv: () => env,
		onAlarmError: (error, objectId) => {
			console.error(`[2fa] Durable Object alarm failed (${objectId}):`, error);
		},
	});

	Object.assign(env, {
		SECRETS_KV: storage.kv,
		SECRETS_STORE: storage.durableObjects,
		ENVIRONMENT: process.env.ENVIRONMENT || 'production',
		COOKIE_SECURE: process.env.COOKIE_SECURE || 'auto',
		...(process.env.ENCRYPTION_KEY ? { ENCRYPTION_KEY: process.env.ENCRYPTION_KEY } : {}),
		...(process.env.SW_VERSION ? { SW_VERSION: process.env.SW_VERSION } : {}),
		...(process.env.LOG_LEVEL ? { LOG_LEVEL: process.env.LOG_LEVEL } : {}),
	});

	storage.restoreAlarms();

	const pendingTasks = new Set();
	const trackTask = (promise) => {
		const tracked = Promise.resolve(promise)
			.catch((error) => {
				console.error('[2fa] Background task failed:', error);
			})
			.finally(() => {
				pendingTasks.delete(tracked);
			});
		pendingTasks.add(tracked);
		return tracked;
	};

	const createExecutionContext = () => ({
		waitUntil(promise) {
			trackTask(promise);
		},
		passThroughOnException() {},
	});

	const server = http.createServer(async (req, res) => {
		try {
			const protocol = resolveRequestProtocol(req);
			const reqHost = getHeaderFirstValue(req.headers.host) || `127.0.0.1:${port}`;
			const url = new URL(req.url || '/', `${protocol}://${reqHost}`).toString();
			const method = (req.method || 'GET').toUpperCase();
			const headers = buildWebHeaders(req);

			let body;
			if (method !== 'GET' && method !== 'HEAD') {
				body = await readRequestBody(req);
			}

			const webRequest = new Request(url, {
				method,
				headers,
				...(body !== undefined ? { body } : {}),
			});

			const webResponse = await worker.fetch(webRequest, env, createExecutionContext());
			writeWebResponse(res, webResponse, { isHttps: protocol === 'https' });
		} catch (error) {
			if (error instanceof PayloadTooLargeError) {
				if (!res.headersSent) {
					res.writeHead(413, { 'Content-Type': 'application/json' });
				}
				res.end(JSON.stringify({ error: 'Payload Too Large', message: '请求体过大' }));
				return;
			}
			console.error('[2fa] Unhandled HTTP server error:', error);
			if (!res.headersSent) {
				res.writeHead(500, { 'Content-Type': 'application/json' });
			}
			if (!res.writableEnded) {
				res.end(JSON.stringify({ error: 'Internal Server Error' }));
			}
		}
	});

	let lastBackupDate = '';
	let cronTimer = null;
	if (backupCronEnabled && typeof worker.scheduled === 'function') {
		cronTimer = setInterval(() => {
			const now = new Date();
			if (now.getUTCHours() === backupCronUtcHour && now.getUTCMinutes() === 0) {
				const today = now.toISOString().slice(0, 10);
				if (lastBackupDate === today) {
					return;
				}
				lastBackupDate = today;
				trackTask(
					worker.scheduled(
						{
							cron: `0 ${backupCronUtcHour} * * *`,
							scheduledTime: now.getTime(),
						},
						env,
						createExecutionContext(),
					),
				);
			}
		}, 60 * 1000);
		if (typeof cronTimer.unref === 'function') {
			cronTimer.unref();
		}
	}

	await new Promise((resolveListen, rejectListen) => {
		server.once('error', rejectListen);
		server.listen(port, host, () => {
			server.off('error', rejectListen);
			resolveListen();
		});
	});

	console.log(`[2fa] Server listening on http://${host}:${port} (dataDir=${dataDir}, cookieSecure=${env.COOKIE_SECURE})`);

	let shuttingDown = false;
	const shutdown = async (signal) => {
		if (shuttingDown) {
			return;
		}
		shuttingDown = true;
		console.log(`[2fa] Received ${signal}, shutting down...`);
		if (cronTimer) {
			clearInterval(cronTimer);
		}

		await Promise.race([
			Promise.allSettled([
				new Promise((resolveClose) => server.close(() => resolveClose())),
				...Array.from(pendingTasks),
			]),
			new Promise((resolveTimeout) => setTimeout(resolveTimeout, SHUTDOWN_TIMEOUT_MS)),
		]);

		storage.close();
		process.exit(0);
	};

	process.on('SIGINT', () => void shutdown('SIGINT'));
	process.on('SIGTERM', () => void shutdown('SIGTERM'));

	return { server, storage, env };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
	startServer().catch((error) => {
		console.error('[2fa] Fatal startup error:', error);
		process.exit(1);
	});
}
