import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { deserialize, serialize } from 'node:v8';

const MAX_KV_LIST_LIMIT = 1000;
const MAX_TIMEOUT_MS = 2147483647;

function configureConnection(db) {
	db.exec(`
		PRAGMA journal_mode = WAL;
		PRAGMA synchronous = NORMAL;
		PRAGMA busy_timeout = 5000;
	`);
	return db;
}

function createSerialLock() {
	let tail = Promise.resolve();
	return async (fn) => {
		const run = tail.then(fn, fn);
		tail = run.then(
			() => undefined,
			() => undefined,
		);
		return run;
	};
}

function decodeCursor(cursor) {
	if (!cursor || typeof cursor !== 'string') {
		return null;
	}
	try {
		return Buffer.from(cursor, 'base64').toString('utf8');
	} catch {
		return null;
	}
}

function encodeCursor(key) {
	return Buffer.from(key, 'utf8').toString('base64');
}

function normalizeKvType(typeOrOptions) {
	const type = typeof typeOrOptions === 'string' ? typeOrOptions : typeOrOptions?.type;
	return type || 'text';
}

function bufferToArrayBuffer(buffer) {
	return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
}

function decodeKvValue(buffer, type) {
	if (buffer === null || buffer === undefined) {
		return null;
	}
	const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
	switch (type) {
		case 'text':
			return buf.toString('utf8');
		case 'json':
			return JSON.parse(buf.toString('utf8'));
		case 'arrayBuffer':
			return bufferToArrayBuffer(buf);
		case 'stream': {
			const copy = new Uint8Array(buf.byteLength);
			copy.set(buf);
			return new ReadableStream({
				start(controller) {
					if (copy.byteLength > 0) {
						controller.enqueue(copy);
					}
					controller.close();
				},
			});
		}
		default:
			throw new TypeError(`Unsupported KV value type: ${type}`);
	}
}

async function encodeKvValue(value) {
	if (typeof value === 'string') {
		return Buffer.from(value, 'utf8');
	}
	if (value instanceof ArrayBuffer) {
		return Buffer.from(value);
	}
	if (ArrayBuffer.isView(value)) {
		return Buffer.from(value.buffer, value.byteOffset, value.byteLength);
	}
	if (value && typeof value.getReader === 'function') {
		const reader = value.getReader();
		const chunks = [];
		while (true) {
			const { done, value: chunk } = await reader.read();
			if (done) {
				break;
			}
			if (chunk !== undefined) {
				chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
			}
		}
		return Buffer.concat(chunks);
	}
	throw new TypeError('Unsupported KV value input');
}

function parseMetadata(raw) {
	if (raw === null || raw === undefined) {
		return null;
	}
	try {
		return JSON.parse(raw);
	} catch {
		return null;
	}
}

function resolveExpiration(options = {}) {
	if (options.expiration !== undefined && options.expiration !== null) {
		const exp = Number(options.expiration);
		if (!Number.isFinite(exp)) {
			throw new TypeError('Invalid KV expiration');
		}
		return Math.floor(exp);
	}
	if (options.expirationTtl !== undefined && options.expirationTtl !== null) {
		const ttl = Number(options.expirationTtl);
		if (!Number.isFinite(ttl) || ttl <= 0) {
			throw new TypeError('Invalid KV expirationTtl');
		}
		return Math.floor(Date.now() / 1000) + Math.floor(ttl);
	}
	return null;
}

function normalizeAlarmTimestamp(scheduledTime) {
	if (scheduledTime instanceof Date) {
		return scheduledTime.getTime();
	}
	const ts = Number(scheduledTime);
	if (!Number.isFinite(ts)) {
		throw new TypeError('Invalid alarm timestamp');
	}
	return Math.floor(ts);
}

/**
 * SQLite-backed Cloudflare Workers KV compatible namespace.
 */
export class SqliteKVNamespace {
	constructor(dbPath) {
		mkdirSync(dirname(dbPath), { recursive: true });
		this.db = configureConnection(new DatabaseSync(dbPath));
		this.db.exec(`
			CREATE TABLE IF NOT EXISTS kv_store (
				key TEXT PRIMARY KEY,
				value BLOB NOT NULL,
				metadata TEXT,
				expiration INTEGER
			);
			CREATE INDEX IF NOT EXISTS idx_kv_expiration ON kv_store(expiration) WHERE expiration IS NOT NULL;
		`);

		this.stmtGet = this.db.prepare('SELECT value, metadata, expiration FROM kv_store WHERE key = ?');
		this.stmtPut = this.db.prepare(
			'INSERT INTO kv_store (key, value, metadata, expiration) VALUES (?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, metadata = excluded.metadata, expiration = excluded.expiration',
		);
		this.stmtDelete = this.db.prepare('DELETE FROM kv_store WHERE key = ?');
		this.stmtCleanupKey = this.db.prepare('DELETE FROM kv_store WHERE key = ? AND expiration IS NOT NULL AND expiration <= ?');
	}

	_readRow(key, nowSec) {
		const row = this.stmtGet.get(key);
		if (!row) {
			return null;
		}
		if (row.expiration !== null && row.expiration !== undefined && row.expiration <= nowSec) {
			this.stmtCleanupKey.run(key, nowSec);
			return null;
		}
		return row;
	}

	async get(key, typeOrOptions) {
		const type = normalizeKvType(typeOrOptions);
		const nowSec = Math.floor(Date.now() / 1000);
		if (Array.isArray(key)) {
			const result = new Map();
			for (const name of key) {
				const row = this._readRow(String(name), nowSec);
				result.set(String(name), row ? decodeKvValue(row.value, type) : null);
			}
			return result;
		}
		const row = this._readRow(String(key), nowSec);
		return row ? decodeKvValue(row.value, type) : null;
	}

	async getWithMetadata(key, typeOrOptions) {
		const type = normalizeKvType(typeOrOptions);
		const nowSec = Math.floor(Date.now() / 1000);
		if (Array.isArray(key)) {
			const result = new Map();
			for (const name of key) {
				const row = this._readRow(String(name), nowSec);
				result.set(String(name), {
					value: row ? decodeKvValue(row.value, type) : null,
					metadata: row ? parseMetadata(row.metadata) : null,
				});
			}
			return result;
		}
		const row = this._readRow(String(key), nowSec);
		if (!row) {
			return { value: null, metadata: null, cacheStatus: null };
		}
		return {
			value: decodeKvValue(row.value, type),
			metadata: parseMetadata(row.metadata),
			cacheStatus: null,
		};
	}

	async put(key, value, options = {}) {
		const buffer = await encodeKvValue(value);
		const metadata = options.metadata !== undefined && options.metadata !== null ? JSON.stringify(options.metadata) : null;
		const expiration = resolveExpiration(options);
		this.stmtPut.run(String(key), buffer, metadata, expiration);
	}

	async delete(key) {
		this.stmtDelete.run(String(key));
	}

	async list(options = {}) {
		const prefix = typeof options.prefix === 'string' ? options.prefix : '';
		const rawLimit = options.limit === undefined ? MAX_KV_LIST_LIMIT : Number(options.limit);
		const limit = Math.max(1, Math.min(MAX_KV_LIST_LIMIT, Number.isFinite(rawLimit) ? Math.floor(rawLimit) : MAX_KV_LIST_LIMIT));
		const cursorKey = decodeCursor(options.cursor);
		const nowSec = Math.floor(Date.now() / 1000);

		const conditions = ['(expiration IS NULL OR expiration > ?)'];
		const params = [nowSec];

		if (prefix) {
			conditions.push('substr(key, 1, ?) = ?');
			params.push(prefix.length, prefix);
		}
		if (cursorKey !== null) {
			conditions.push('key > ?');
			params.push(cursorKey);
		}

		const sql = `SELECT key, metadata, expiration FROM kv_store WHERE ${conditions.join(' AND ')} ORDER BY key COLLATE BINARY ASC LIMIT ?`;
		params.push(limit + 1);

		const rows = this.db.prepare(sql).all(...params);
		const hasMore = rows.length > limit;
		const sliced = hasMore ? rows.slice(0, limit) : rows;

		const keys = sliced.map((row) => {
			const entry = { name: row.key };
			if (row.expiration !== null && row.expiration !== undefined) {
				entry.expiration = row.expiration;
			}
			if (row.metadata !== null && row.metadata !== undefined) {
				entry.metadata = parseMetadata(row.metadata);
			}
			return entry;
		});

		if (hasMore && keys.length > 0) {
			return {
				keys,
				list_complete: false,
				cursor: encodeCursor(keys[keys.length - 1].name),
			};
		}

		return {
			keys,
			list_complete: true,
		};
	}

	close() {
		this.db.close();
	}
}

function createDurableObjectId(idString, name) {
	return {
		...(name !== undefined ? { name } : {}),
		toString() {
			return idString;
		},
		equals(other) {
			return Boolean(other) && other.toString() === idString;
		},
	};
}

class SqliteDurableObjectStorage {
	constructor(namespace, objectId) {
		this.namespace = namespace;
		this.objectId = objectId;
	}

	_serializeValue(value) {
		return Buffer.from(serialize(value));
	}

	_deserializeValue(buffer) {
		return deserialize(buffer);
	}

	_getSync(keyOrKeys) {
		if (Array.isArray(keyOrKeys)) {
			const result = new Map();
			for (const rawKey of keyOrKeys) {
				const key = String(rawKey);
				const row = this.namespace.stmtGet.get(this.objectId, key);
				if (row) {
					result.set(key, this._deserializeValue(row.value));
				}
			}
			return result;
		}
		const row = this.namespace.stmtGet.get(this.objectId, String(keyOrKeys));
		return row ? this._deserializeValue(row.value) : undefined;
	}

	_putSync(keyOrEntries, value, useTransaction) {
		if (typeof keyOrEntries === 'string') {
			this.namespace.stmtPut.run(this.objectId, keyOrEntries, this._serializeValue(value));
			return;
		}

		const entries = keyOrEntries instanceof Map ? Array.from(keyOrEntries.entries()) : Object.entries(keyOrEntries || {});
		if (entries.length === 0) {
			return;
		}

		const writeAll = () => {
			for (const [k, v] of entries) {
				this.namespace.stmtPut.run(this.objectId, String(k), this._serializeValue(v));
			}
		};

		if (!useTransaction || entries.length === 1) {
			writeAll();
			return;
		}

		this.namespace.db.exec('BEGIN IMMEDIATE');
		try {
			writeAll();
			this.namespace.db.exec('COMMIT');
		} catch (error) {
			this.namespace.db.exec('ROLLBACK');
			throw error;
		}
	}

	_deleteSync(keyOrKeys, useTransaction) {
		if (!Array.isArray(keyOrKeys)) {
			const info = this.namespace.stmtDelete.run(this.objectId, String(keyOrKeys));
			return info.changes > 0;
		}

		if (keyOrKeys.length === 0) {
			return 0;
		}

		const deleteAll = () => {
			let deleted = 0;
			for (const k of keyOrKeys) {
				const info = this.namespace.stmtDelete.run(this.objectId, String(k));
				deleted += info.changes;
			}
			return deleted;
		};

		if (!useTransaction || keyOrKeys.length === 1) {
			return deleteAll();
		}

		this.namespace.db.exec('BEGIN IMMEDIATE');
		try {
			const deleted = deleteAll();
			this.namespace.db.exec('COMMIT');
			return deleted;
		} catch (error) {
			this.namespace.db.exec('ROLLBACK');
			throw error;
		}
	}

	_listSync(options = {}) {
		const conditions = ['object_id = ?'];
		const params = [this.objectId];

		if (typeof options.prefix === 'string' && options.prefix.length > 0) {
			conditions.push('substr(key, 1, ?) = ?');
			params.push(options.prefix.length, options.prefix);
		}
		if (typeof options.start === 'string') {
			conditions.push('key >= ?');
			params.push(options.start);
		}
		if (typeof options.startAfter === 'string') {
			conditions.push('key > ?');
			params.push(options.startAfter);
		}
		if (typeof options.end === 'string') {
			conditions.push('key < ?');
			params.push(options.end);
		}

		const direction = options.reverse ? 'DESC' : 'ASC';
		let sql = `SELECT key, value FROM do_storage WHERE ${conditions.join(' AND ')} ORDER BY key COLLATE BINARY ${direction}`;
		if (options.limit !== undefined && options.limit !== null) {
			const limit = Math.max(0, Math.floor(Number(options.limit)));
			sql += ' LIMIT ?';
			params.push(limit);
		}

		const rows = this.namespace.db.prepare(sql).all(...params);
		const result = new Map();
		for (const row of rows) {
			result.set(row.key, this._deserializeValue(row.value));
		}
		return result;
	}

	_getAlarmSync() {
		const row = this.namespace.stmtGetAlarm.get(this.objectId);
		return row ? row.scheduled_time : null;
	}

	_setAlarmSync(scheduledTime) {
		const ts = normalizeAlarmTimestamp(scheduledTime);
		this.namespace.stmtSetAlarm.run(this.objectId, ts);
		return ts;
	}

	_deleteAlarmSync() {
		this.namespace.stmtDeleteAlarm.run(this.objectId);
	}

	async get(keyOrKeys) {
		return this.namespace.withLock(() => this._getSync(keyOrKeys));
	}

	async put(keyOrEntries, value) {
		return this.namespace.withLock(() => this._putSync(keyOrEntries, value, true));
	}

	async delete(keyOrKeys) {
		return this.namespace.withLock(() => this._deleteSync(keyOrKeys, true));
	}

	async list(options = {}) {
		return this.namespace.withLock(() => this._listSync(options));
	}

	async getAlarm() {
		return this.namespace.withLock(() => this._getAlarmSync());
	}

	async setAlarm(scheduledTime) {
		const ts = await this.namespace.withLock(() => this._setAlarmSync(scheduledTime));
		this.namespace.scheduleAlarmTimer(this.objectId, ts);
	}

	async deleteAlarm() {
		await this.namespace.withLock(() => this._deleteAlarmSync());
		this.namespace.clearAlarmTimer(this.objectId);
	}

	async transaction(closure) {
		let committedAlarm;
		let alarmDeleted = false;

		const result = await this.namespace.withLock(async () => {
			let rolledBack = false;
			this.namespace.db.exec('BEGIN IMMEDIATE');
			const tx = {
				get: async (keyOrKeys) => this._getSync(keyOrKeys),
				put: async (keyOrEntries, value) => this._putSync(keyOrEntries, value, false),
				delete: async (keyOrKeys) => this._deleteSync(keyOrKeys, false),
				list: async (options = {}) => this._listSync(options),
				getAlarm: async () => this._getAlarmSync(),
				setAlarm: async (scheduledTime) => {
					committedAlarm = this._setAlarmSync(scheduledTime);
					alarmDeleted = false;
				},
				deleteAlarm: async () => {
					this._deleteAlarmSync();
					committedAlarm = undefined;
					alarmDeleted = true;
				},
				rollback: () => {
					rolledBack = true;
				},
			};

			try {
				const out = await closure(tx);
				if (rolledBack) {
					this.namespace.db.exec('ROLLBACK');
					committedAlarm = undefined;
					alarmDeleted = false;
					return out;
				}
				this.namespace.db.exec('COMMIT');
				return out;
			} catch (error) {
				try {
					this.namespace.db.exec('ROLLBACK');
				} catch {
					// Ignore rollback failure when transaction is already inactive.
				}
				committedAlarm = undefined;
				alarmDeleted = false;
				throw error;
			}
		});

		if (alarmDeleted) {
			this.namespace.clearAlarmTimer(this.objectId);
		} else if (committedAlarm !== undefined) {
			this.namespace.scheduleAlarmTimer(this.objectId, committedAlarm);
		}

		return result;
	}
}

/**
 * SQLite-backed Durable Object namespace compatible with SecretsStore and ThemeStore.
 */
export class SqliteDurableObjectNamespace {
	constructor({ dbPath, ObjectClass, getEnv, onAlarmError }) {
		mkdirSync(dirname(dbPath), { recursive: true });
		this.db = configureConnection(new DatabaseSync(dbPath));
		this.ObjectClass = ObjectClass;
		this.getEnv = getEnv;
		this.onAlarmError = onAlarmError;
		this.withLock = createSerialLock();
		this.instances = new Map();
		this.alarmTimers = new Map();
		this.closed = false;

		this.db.exec(`
			CREATE TABLE IF NOT EXISTS do_storage (
				object_id TEXT NOT NULL,
				key TEXT NOT NULL,
				value BLOB NOT NULL,
				PRIMARY KEY (object_id, key)
			);
			CREATE TABLE IF NOT EXISTS do_alarms (
				object_id TEXT PRIMARY KEY,
				scheduled_time INTEGER NOT NULL
			);
		`);

		this.stmtGet = this.db.prepare('SELECT value FROM do_storage WHERE object_id = ? AND key = ?');
		this.stmtPut = this.db.prepare(
			'INSERT INTO do_storage (object_id, key, value) VALUES (?, ?, ?) ON CONFLICT(object_id, key) DO UPDATE SET value = excluded.value',
		);
		this.stmtDelete = this.db.prepare('DELETE FROM do_storage WHERE object_id = ? AND key = ?');
		this.stmtGetAlarm = this.db.prepare('SELECT scheduled_time FROM do_alarms WHERE object_id = ?');
		this.stmtSetAlarm = this.db.prepare(
			'INSERT INTO do_alarms (object_id, scheduled_time) VALUES (?, ?) ON CONFLICT(object_id) DO UPDATE SET scheduled_time = excluded.scheduled_time',
		);
		this.stmtDeleteAlarm = this.db.prepare('DELETE FROM do_alarms WHERE object_id = ?');
		this.stmtListAlarms = this.db.prepare('SELECT object_id, scheduled_time FROM do_alarms');
	}

	idFromName(name) {
		const normalized = String(name);
		const idHex = createHash('sha256').update(normalized).digest('hex');
		return createDurableObjectId(idHex, normalized);
	}

	idFromString(id) {
		return createDurableObjectId(String(id));
	}

	_getOrCreateInstance(idObj) {
		const objectId = idObj.toString();
		const entry = this.instances.get(objectId);
		if (entry) {
			return entry.instance;
		}
		const storage = new SqliteDurableObjectStorage(this, objectId);
		const state = {
			id: idObj,
			storage,
			waitUntil(promise) {
				Promise.resolve(promise).catch(() => undefined);
			},
			blockConcurrencyWhile(fn) {
				return Promise.resolve().then(fn);
			},
		};
		const instance = new this.ObjectClass(state, this.getEnv());
		this.instances.set(objectId, { instance, state });
		return instance;
	}

	get(id) {
		const idObj = typeof id === 'string' ? this.idFromString(id) : id;
		const instance = this._getOrCreateInstance(idObj);
		return {
			id: idObj,
			fetch(input, init) {
				const request = input instanceof Request ? input : new Request(input, init);
				return instance.fetch(request);
			},
		};
	}

	clearAlarmTimer(objectId) {
		const timer = this.alarmTimers.get(objectId);
		if (timer) {
			clearTimeout(timer);
			this.alarmTimers.delete(objectId);
		}
	}

	scheduleAlarmTimer(objectId, scheduledTime) {
		if (this.closed) {
			return;
		}
		this.clearAlarmTimer(objectId);
		const delay = Math.max(0, scheduledTime - Date.now());
		const timeoutMs = Math.min(delay, MAX_TIMEOUT_MS);
		const timer = setTimeout(() => {
			this.alarmTimers.delete(objectId);
			void this._runAlarmIfDue(objectId);
		}, timeoutMs);
		if (typeof timer.unref === 'function') {
			timer.unref();
		}
		this.alarmTimers.set(objectId, timer);
	}

	async _runAlarmIfDue(objectId) {
		if (this.closed) {
			return;
		}
		const dueTimestamp = await this.withLock(() => {
			const row = this.stmtGetAlarm.get(objectId);
			if (!row) {
				return null;
			}
			if (row.scheduled_time > Date.now()) {
				return row.scheduled_time;
			}
			this.stmtDeleteAlarm.run(objectId);
			return 0;
		});

		if (dueTimestamp === null) {
			return;
		}
		if (dueTimestamp > 0) {
			this.scheduleAlarmTimer(objectId, dueTimestamp);
			return;
		}

		try {
			const instance = this._getOrCreateInstance(this.idFromString(objectId));
			if (typeof instance.alarm === 'function') {
				await instance.alarm();
			}
		} catch (error) {
			if (typeof this.onAlarmError === 'function') {
				this.onAlarmError(error, objectId);
			}
		}
	}

	restoreAlarms() {
		if (this.closed) {
			return;
		}
		const rows = this.stmtListAlarms.all();
		for (const row of rows) {
			this.scheduleAlarmTimer(row.object_id, row.scheduled_time);
		}
	}

	close() {
		this.closed = true;
		for (const timer of this.alarmTimers.values()) {
			clearTimeout(timer);
		}
		this.alarmTimers.clear();
		this.db.close();
	}
}

export function createSqliteStorage({ dataDir, ObjectClass, getEnv, onAlarmError }) {
	const dbPath = join(dataDir, '2fa.db');
	const kv = new SqliteKVNamespace(dbPath);
	const durableObjects = new SqliteDurableObjectNamespace({
		dbPath,
		ObjectClass,
		getEnv,
		onAlarmError,
	});
	return {
		dbPath,
		kv,
		durableObjects,
		restoreAlarms() {
			durableObjects.restoreAlarms();
		},
		close() {
			durableObjects.close();
			kv.close();
		},
	};
}
