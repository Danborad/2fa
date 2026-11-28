/**
 * Favicon 代理 API
 * 优先返回离线内置品牌图标 + 本地 KV 缓存；未命中时多源并发竞速回源。
 * 解决中国网络环境下无法稳定访问外部图标服务的问题。
 */

import { getBuiltinIconSvg } from '../ui/config/builtinIcons.js';
import { createErrorResponse } from '../utils/response.js';
import { getLogger } from '../utils/logger.js';

const FAVICON_CACHE_PREFIX = 'favicon_cache:';
const FAVICON_CACHE_TTL_SECONDS = 7 * 24 * 60 * 60;
const MAX_CACHED_FAVICON_BYTES = 128 * 1024;

/**
 * Favicon API 上游源配置（并发竞速，最先返回有效图片者胜出）
 */
const FAVICON_SOURCES = [
	{
		name: 'Direct-HTTPS',
		url: (domain) => `https://${domain}/favicon.ico`,
		timeout: 2500,
	},
	{
		name: 'DuckDuckGo',
		url: (domain) => `https://icons.duckduckgo.com/ip3/${domain}.ico`,
		timeout: 2500,
	},
	{
		name: 'Yandex',
		url: (domain) => `https://favicon.yandex.net/favicon/${domain}`,
		timeout: 2500,
	},
	{
		name: 'Google',
		url: (domain) => `https://www.google.com/s2/favicons?domain=${domain}&sz=64`,
		timeout: 2500,
	},
];

function bytesToBase64(bytes) {
	let binary = '';
	const chunkSize = 0x8000;
	for (let i = 0; i < bytes.length; i += chunkSize) {
		binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
	}
	return btoa(binary);
}

function base64ToBytes(base64) {
	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) {
		bytes[i] = binary.charCodeAt(i);
	}
	return bytes;
}

async function fetchFromSource(source, domain, sharedSignal) {
	const controller = new AbortController();
	const onAbort = () => controller.abort();
	sharedSignal.addEventListener('abort', onAbort, { once: true });
	const timeoutId = setTimeout(() => controller.abort(), source.timeout);

	try {
		const response = await fetch(source.url(domain), {
			signal: controller.signal,
			headers: {
				'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
				Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
			},
		});

		const contentType = response.headers.get('content-type') || '';
		if (!response.ok || !contentType.toLowerCase().startsWith('image/')) {
			throw new Error(`${source.name} invalid response: ${response.status}`);
		}

		const buffer = await response.arrayBuffer();
		if (buffer.byteLength === 0) {
			throw new Error(`${source.name} empty image`);
		}

		return {
			sourceName: source.name,
			status: response.status,
			contentType: contentType || 'image/x-icon',
			bytes: new Uint8Array(buffer),
		};
	} finally {
		clearTimeout(timeoutId);
		sharedSignal.removeEventListener('abort', onAbort);
	}
}

/**
 * 处理 favicon 代理请求
 * @param {Request} request - HTTP 请求对象
 * @param {Object} env - 环境变量
 * @param {string} domain - 域名
 * @returns {Promise<Response>} favicon 图片响应
 */
export async function handleFaviconProxy(request, env, domain) {
	const logger = getLogger(env);

	if (!domain || !isValidDomain(domain)) {
		return createErrorResponse('无效域名', '请提供有效的域名', 400, request);
	}

	const normalizedDomain = domain.toLowerCase();

	// 1. 优先命中内置离线 SVG 品牌图标（0ms，完全不依赖外网）
	const builtinSvg = getBuiltinIconSvg(normalizedDomain);
	if (builtinSvg) {
		return new Response(builtinSvg, {
			status: 200,
			headers: {
				'Content-Type': 'image/svg+xml; charset=utf-8',
				'Cache-Control': 'public, max-age=3600, must-revalidate',
				ETag: `"builtin-v2-${normalizedDomain}"`,
				'X-Favicon-Source': 'builtin',
				'Access-Control-Allow-Origin': '*',
			},
		});
	}

	// 2. 查询本地 KV 持久化缓存
	const cacheKey = `${FAVICON_CACHE_PREFIX}${normalizedDomain}`;
	if (env?.SECRETS_KV) {
		try {
			const cached = await env.SECRETS_KV.get(cacheKey, 'json');
			if (cached && typeof cached.dataBase64 === 'string' && cached.dataBase64.length > 0) {
				return new Response(base64ToBytes(cached.dataBase64), {
					status: 200,
					headers: {
						'Content-Type': cached.contentType || 'image/x-icon',
						'Cache-Control': 'public, max-age=604800',
						'X-Favicon-Source': 'cache',
						'Access-Control-Allow-Origin': '*',
					},
				});
			}
		} catch (cacheError) {
			logger.debug('读取本地 favicon 缓存失败', { domain: normalizedDomain, error: cacheError.message });
		}
	}

	// 3. 多源并发竞速回源
	const raceController = new AbortController();
	try {
		const winner = await Promise.any(FAVICON_SOURCES.map((source) => fetchFromSource(source, normalizedDomain, raceController.signal)));
		raceController.abort();

		if (env?.SECRETS_KV && winner.bytes.byteLength <= MAX_CACHED_FAVICON_BYTES) {
			await env.SECRETS_KV.put(
				cacheKey,
				JSON.stringify({
					contentType: winner.contentType,
					dataBase64: bytesToBase64(winner.bytes),
				}),
				{ expirationTtl: FAVICON_CACHE_TTL_SECONDS },
			).catch(() => undefined);
		}

		logger.info(`成功从 ${winner.sourceName} 获取 favicon`, { domain: normalizedDomain });

		return new Response(winner.bytes, {
			status: winner.status,
			headers: {
				'Content-Type': winner.contentType,
				'Cache-Control': 'public, max-age=86400',
				'X-Favicon-Source': winner.sourceName,
				'Access-Control-Allow-Origin': '*',
			},
		});
	} catch (aggregateError) {
		raceController.abort();
		const lastMessage = aggregateError?.errors?.[0]?.message || aggregateError?.message || 'All sources failed';
		logger.warn('所有 favicon 源都失败', { domain: normalizedDomain, lastError: lastMessage });

		return new Response('', {
			status: 404,
			statusText: 'Not Found',
			headers: {
				'Content-Type': 'text/plain',
				'Cache-Control': 'no-cache',
				'X-Favicon-Error': lastMessage,
			},
		});
	}
}

/**
 * 验证域名格式
 * @param {string} domain - 域名
 * @returns {boolean} 是否有效
 */
function isValidDomain(domain) {
	const domainRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

	if (domain.includes('..') || domain.includes('//') || domain.includes('@')) {
		return false;
	}

	return domainRegex.test(domain) && domain.length <= 253;
}
