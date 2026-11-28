import { SERVICE_FAMILY_ALIASES } from './serviceLogos.js';

function svgBadge(bg, content, textColor = '#ffffff') {
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="${bg}"/><g fill="${textColor}">${content}</g></svg>`;
}

function monogram(bg, text, opts = {}) {
	const { color = '#ffffff', fontSize = text.length > 2 ? 10 : text.length === 2 ? 13 : 16 } = opts;
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="${bg}"/><text x="16" y="16.5" text-anchor="middle" dominant-baseline="central" fill="${color}" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif" font-size="${fontSize}" font-weight="700">${text}</text></svg>`;
}

const GOOGLE_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#ffffff"/><path d="M25.6 16.2c0-.7-.1-1.4-.2-2H16v3.9h5.4c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.4Z" fill="#4285F4"/><path d="M16 26c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.9-1.8-5.7-4.2H7v2.6C8.6 23.8 12.1 26 16 26Z" fill="#34A853"/><path d="M10.3 17.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9v-2.6H7A9.9 9.9 0 0 0 6 16c0 1.6.4 3.1 1 4.5l3.3-2.6Z" fill="#FBBC05"/><path d="M16 9.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9C21 6.9 18.7 6 16 6c-3.9 0-7.4 2.2-9 5.5l3.3 2.6c.8-2.4 3.1-4.2 5.7-4.2Z" fill="#EA4335"/></svg>';

const GMAIL_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#ffffff"/><path d="M6 11.2V22a1.5 1.5 0 0 0 1.5 1.5H10V14l6 4.4 6-4.4v9.5h2.5A1.5 1.5 0 0 0 26 22V11.2a1.8 1.8 0 0 0-2.9-1.4L16 15.1 8.9 9.8A1.8 1.8 0 0 0 6 11.2Z" fill="#EA4335"/><path d="M6 11.2V22a1.5 1.5 0 0 0 1.5 1.5H10V14l-4-2.8Z" fill="#4285F4"/><path d="M26 11.2V22a1.5 1.5 0 0 1-1.5 1.5H22V14l4-2.8Z" fill="#34A853"/><path d="M22 14v-3.8l1.1-.8A1.8 1.8 0 0 1 26 11.2L22 14Z" fill="#FBBC04"/></svg>';

const MICROSOFT_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#f3f4f6"/><rect x="7" y="7" width="8.5" height="8.5" fill="#F25022"/><rect x="16.5" y="7" width="8.5" height="8.5" fill="#7FBA00"/><rect x="7" y="16.5" width="8.5" height="8.5" fill="#00A4EF"/><rect x="16.5" y="16.5" width="8.5" height="8.5" fill="#FFB900"/></svg>';

const OUTLOOK_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#0078D4"/><rect x="11" y="9" width="14" height="14" rx="2" fill="#50D9FF"/><path d="M6 10.5 17 8v16L6 21.5v-11Z" fill="#0364B8"/><circle cx="11.5" cy="16" r="3.4" stroke="#ffffff" stroke-width="1.8"/></svg>';

const APPLE_SVG = svgBadge(
	'#18181b',
	'<path d="M19.4 16.5c0-2.1 1.7-3.2 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.2.8-.7 0-1.7-.8-2.8-.7-1.4 0-2.7.8-3.4 2.1-1.5 2.5-.4 6.3 1 8.3.7 1 1.5 2.1 2.6 2 1-.1 1.4-.7 2.7-.7s1.6.7 2.7.6c1.1 0 1.8-1 2.5-2 .8-1.1 1.1-2.2 1.1-2.3 0 0-2-.8-2-3.2Zm-2.1-6.2c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2Z"/>',
);

const GITHUB_SVG = svgBadge(
	'#18181b',
	'<path fill-rule="evenodd" clip-rule="evenodd" d="M16 6.2c-5.5 0-10 4.5-10 10 0 4.4 2.9 8.2 6.8 9.5.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.2-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.5.1 2.7.7.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5 4-1.3 6.8-5.1 6.8-9.5 0-5.5-4.5-10-10-10Z"/>',
);

const GITLAB_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#1f1f29"/><path d="m16 24.5 3.6-11h-7.2l3.6 11Z" fill="#E24329"/><path d="m16 24.5-3.6-11H7.3L16 24.5Z" fill="#FC6D26"/><path d="M7.3 13.5 6.2 17a.8.8 0 0 0 .3.9L16 24.5 7.3 13.5Z" fill="#FCA326"/><path d="M7.3 13.5h5.1L10.2 6.8a.4.4 0 0 0-.8 0l-2.1 6.7Z" fill="#E24329"/><path d="m16 24.5 3.6-11h5.1L16 24.5Z" fill="#FC6D26"/><path d="m24.7 13.5 1.1 3.5a.8.8 0 0 1-.3.9L16 24.5l8.7-11Z" fill="#FCA326"/><path d="M24.7 13.5h-5.1l2.2-6.7a.4.4 0 0 1 .8 0l2.1 6.7Z" fill="#E24329"/></svg>';

const AWS_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#232F3E"/><text x="16" y="14" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-family="Arial,sans-serif" font-size="10.5" font-weight="700">AWS</text><path d="M8.5 20.5c4.5 3.2 10.5 3.2 14.8.2" stroke="#FF9900" stroke-width="2" stroke-linecap="round"/><path d="m21.3 19.6 2.6.6-.7 2.5" stroke="#FF9900" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const AMAZON_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#232F3E"/><text x="16" y="14.5" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-family="Arial,sans-serif" font-size="14" font-weight="700">a</text><path d="M8.5 21c4.5 3 10.5 3 14.8.2" stroke="#FF9900" stroke-width="2" stroke-linecap="round"/><path d="m21.3 20.1 2.6.6-.7 2.5" stroke="#FF9900" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const OPENAI_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#10A37F"/><g transform="translate(4 4)" fill="#ffffff"><path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5Z"/></g></svg>';

const X_SVG = svgBadge(
	'#111827',
	'<path d="M17.8 14.5 24.4 7h-1.6l-5.7 6.5L12.6 7H7.3l6.9 10L7.3 25h1.6l6-6.9 4.8 6.9h5.3l-7.2-10.5Zm-2.1 2.5-.7-1-5.6-7.8h2.4l4.5 6.3.7 1 5.8 8.2h-2.4l-4.7-6.7Z"/>',
);

const XAI_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#111827"/><path d="M19.8 14.2 24.6 7.5h-2.4l-3.6 5.1-3-3.6a6.2 6.2 0 1 0 3.7 9.9l-2-1.6a3.7 3.7 0 1 1-4.9-5.3l3.1 3.7-5.9 8.3h2.4l4.7-6.6 3.5 4.2a6.2 6.2 0 0 0 2.1-4.8c0-.9-.2-1.8-.5-2.6l-2 2.7v-.2Z" fill="#ffffff"/></svg>';

const TENCENT_CLOUD_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#ffffff"/><path d="M19.8 11.2a5.5 5.5 0 0 0-9.9 2.2A4.1 4.1 0 0 0 6.2 17.5a4.1 4.1 0 0 0 4.1 4.1h11a4.7 4.7 0 0 0 4.7-4.7 4.7 4.7 0 0 0-4.4-4.7 5.5 5.5 0 0 0-1.8-1Z" fill="#00A4FF"/><path d="M19.8 11.2a5.5 5.5 0 0 0-4.9-2.9c-2.3 0-4.3 1.4-5.1 3.4 2.1-.6 4.7-.1 6.6 1.5l3.8 3.1a2.6 2.6 0 0 1-.8 4.4h1.9a4.7 4.7 0 0 0 4.7-4.7 4.7 4.7 0 0 0-4.4-4.7 5.5 5.5 0 0 0-1.8-.1Z" fill="#006EFF"/><path d="M11.1 19.3a2.1 2.1 0 0 1 0-4.2h4.7l2.5 2.1a1.5 1.5 0 0 1-1 2.6h-6.2Z" fill="#ffffff"/></svg>';

const ORACLE_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#ffffff"/><rect x="5" y="10.2" width="22" height="11.6" rx="5.8" stroke="#F80000" stroke-width="3.6"/></svg>';

const ALIYUN_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#FF6A00"/><path d="M11.6 11H8.4A2.4 2.4 0 0 0 6 13.4v5.2A2.4 2.4 0 0 0 8.4 21h3.2v-2.4H8.6v-5.2h3V11Zm8.8 0v2.4h3v5.2h-3V21h3.2a2.4 2.4 0 0 0 2.4-2.4v-5.2A2.4 2.4 0 0 0 23.6 11h-3.2Zm-7.6 3.8v2.4h6.4v-2.4h-6.4Z" fill="#ffffff"/></svg>';

const HUAWEI_CLOUD_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#ffffff"/><g fill="#CF0A2C"><path d="M14.8 18.8 9.2 8.9c-.7-1.1-2-.6-2.5.4-.5 1.1.2 2.4 1.3 3.7l6.8 5.8Z"/><path d="M14 19.6 6.2 13.8c-1.1-.8-1.9.1-1.7 1.2.2 1.2 1.4 2.1 2.9 2.7l6.6 1.9Z"/><path d="m13.6 20.6-7.6-1.4c-1.2-.2-1.4 1-.6 1.8.8.8 2.2 1 3.7.7l4.5-1.1Z"/><path d="m15.6 18.5-1.7-11c-.2-1.3-1.6-1.5-2.3-.6-.8 1-.3 2.5.5 4l3.5 7.6Z"/><path d="m16.4 18.5 1.7-11c.2-1.3 1.6-1.5 2.3-.6.8 1 .3 2.5-.5 4l-3.5 7.6Z"/><path d="m17.2 18.8 5.6-9.9c.7-1.1 2-.6 2.5.4.5 1.1-.2 2.4-1.3 3.7l-6.8 5.8Z"/><path d="m18 19.6 7.8-5.8c1.1-.8 1.9.1 1.7 1.2-.2 1.2-1.4 2.1-2.9 2.7L18 19.6Z"/><path d="m18.4 20.6 7.6-1.4c1.2-.2 1.4 1 .6 1.8-.8.8-2.2 1-3.7.7l-4.5-1.1Z"/></g></svg>';

const CLOUDFLARE_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#F38020"/><path d="M22.8 20.5H9.2a3.3 3.3 0 0 1-.4-6.6 5.2 5.2 0 0 1 9.9-1.4 3.8 3.8 0 0 1 4.9 3.6c0 .2 0 .3-.1.5a2.4 2.4 0 0 1-.7 3.9Z" fill="#ffffff"/></svg>';

const DOCKER_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#1D63ED"/><g fill="#ffffff"><rect x="8.5" y="13.5" width="3" height="2.6" rx="0.4"/><rect x="12" y="13.5" width="3" height="2.6" rx="0.4"/><rect x="15.5" y="13.5" width="3" height="2.6" rx="0.4"/><rect x="12" y="10.4" width="3" height="2.6" rx="0.4"/><rect x="15.5" y="10.4" width="3" height="2.6" rx="0.4"/><path d="M7 17.2h15.2c1.1 0 2-.5 2.6-1.4.4-.6.6-1.3.4-2-.4-.1-1.3 0-1.9.6-.4-.8-.3-1.7-.1-2.1-.6.2-1.4.9-1.6 1.8-.3.9-.1 1.6.1 2H7c-.1 3.7 2.5 6.4 7 6.4 4.7 0 8-2.3 9.3-5.3H7Z"/></g></svg>';

const DISCORD_SVG = svgBadge(
	'#5865F2',
	'<path d="M22.4 10.6a13 13 0 0 0-3.2-1l-.4.8a11.7 11.7 0 0 0-5.6 0l-.4-.8a13 13 0 0 0-3.2 1C7.6 13.6 7 16.6 7.3 19.5a13.1 13.1 0 0 0 3.9 2l.8-1.4a8.4 8.4 0 0 1-1.3-.6l.3-.3a9.2 9.2 0 0 0 8 0l.3.3c-.4.2-.9.4-1.3.6l.8 1.4a13.1 13.1 0 0 0 3.9-2c.4-3.4-.6-6.3-2.3-8.9ZM13 17.7c-.8 0-1.4-.7-1.4-1.6s.6-1.6 1.4-1.6 1.4.7 1.4 1.6-.6 1.6-1.4 1.6Zm6 0c-.8 0-1.4-.7-1.4-1.6s.6-1.6 1.4-1.6 1.4.7 1.4 1.6-.6 1.6-1.4 1.6Z"/>',
);

const TELEGRAM_SVG = svgBadge(
	'#26A5E4',
	'<path d="m23.8 9.2-2.7 13.1c-.2.9-.8 1.1-1.5.7l-4.2-3.1-2 1.9c-.2.2-.4.4-.9.4l.3-4.3 7.8-7c.3-.3-.1-.5-.5-.2l-9.6 6.1-4.1-1.3c-.9-.3-.9-.9.2-1.3L22.5 8.1c.7-.3 1.5.2 1.3 1.1Z"/>',
);

const YOUTUBE_SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" fill="none"><rect width="32" height="32" rx="8" fill="#FF0000"/><path d="M24.6 12.2a2.5 2.5 0 0 0-1.8-1.8C21.2 10 16 10 16 10s-5.2 0-6.8.4a2.5 2.5 0 0 0-1.8 1.8C7 13.8 7 16 7 16s0 2.2.4 3.8a2.5 2.5 0 0 0 1.8 1.8c1.6.4 6.8.4 6.8.4s5.2 0 6.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-3.8.4-3.8s0-2.2-.4-3.8Z" fill="#ffffff"/><path d="M14.2 18.6v-5.2L18.8 16l-4.6 2.6Z" fill="#FF0000"/></svg>';

const WECHAT_SVG = svgBadge(
	'#07C160',
	'<path d="M13.3 9c-3.9 0-7 2.6-7 5.8 0 1.8 1 3.5 2.6 4.5l-.6 2 2.3-1.2c.8.2 1.7.4 2.7.4h.7c-.2-.5-.3-1.1-.3-1.6 0-3 2.9-5.4 6.5-5.4h.6C20.2 10.9 17 9 13.3 9Zm-2.4 4.2a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Zm4.8 0a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Zm4.5 1.3c-3.2 0-5.8 2.1-5.8 4.8s2.6 4.8 5.8 4.8c.7 0 1.4-.1 2.1-.3l1.9 1-.5-1.7c1.3-.9 2.1-2.2 2.1-3.8 0-2.7-2.5-4.8-5.6-4.8Zm-2 3.7a.7.7 0 1 1 0-1.4.7.7 0 0 1 0 1.4Zm3.9 0a.7.7 0 1 1 0-1.4.7.7 0 0 1 0 1.4Z"/>',
);

const BITWARDEN_SVG = svgBadge(
	'#175DDC',
	'<path d="M16 7.5 8.5 10v6.2c0 4.5 3.2 7.8 7.5 9.3 4.3-1.5 7.5-4.8 7.5-9.3V10L16 7.5Zm0 2.4V23c-2.9-1.2-5-3.6-5-6.8v-4.4l5-1.9Z"/>',
);

const STEAM_SVG = svgBadge(
	'#1B2838',
	'<circle cx="19" cy="12.5" r="4" stroke="#ffffff" stroke-width="1.8" fill="none"/><circle cx="19" cy="12.5" r="1.8"/><path d="M7.5 18.8 13 21a3 3 0 0 0 4.3-2l1.8-2.6-3.1-2.2-2.2 3.1-4.8-2a2.2 2.2 0 1 0-1.5 3.5Z"/>',
);

const PROTON_SVG = svgBadge(
	'#6D4AFF',
	'<path d="M10.5 9.5h5.7c3.4 0 5.8 2.1 5.8 5.1 0 3.1-2.4 5.2-5.8 5.2h-2.9v3.7h-2.8V9.5Zm2.8 2.5v5.3h2.7c1.8 0 3-.9 3-2.6 0-1.7-1.2-2.7-3-2.7h-2.7Z"/>',
);

const BUILTIN_ICONS = {
	// Google ecosystem
	'google.com': GOOGLE_SVG,
	'cloud.google.com': GOOGLE_SVG,
	'drive.google.com': GOOGLE_SVG,
	'docs.google.com': GOOGLE_SVG,
	'sheets.google.com': GOOGLE_SVG,
	'slides.google.com': GOOGLE_SVG,
	'meet.google.com': GOOGLE_SVG,
	'domains.google': GOOGLE_SVG,
	'googleapis.com': GOOGLE_SVG,
	'pay.google.com': GOOGLE_SVG,
	'bard.google.com': GOOGLE_SVG,
	'gmail.com': GMAIL_SVG,
	'googlemail.com': GMAIL_SVG,
	'youtube.com': YOUTUBE_SVG,
	'music.youtube.com': YOUTUBE_SVG,
	'firebase.google.com': monogram('#FFCA28', 'FB', { color: '#1f2937' }),
	'gemini.com': monogram('#1A73E8', 'G+'),

	// Microsoft ecosystem
	'microsoft.com': MICROSOFT_SVG,
	'outlook.com': OUTLOOK_SVG,
	'hotmail.com': OUTLOOK_SVG,
	'live.com': OUTLOOK_SVG,
	'msn.com': OUTLOOK_SVG,
	'azure.microsoft.com': monogram('#0078D4', 'Az'),
	'onedrive.live.com': monogram('#0078D4', 'OD'),
	'office.com': monogram('#D83B01', 'O'),
	'teams.microsoft.com': monogram('#6264A7', 'T'),

	// Apple ecosystem
	'apple.com': APPLE_SVG,
	'icloud.com': svgBadge('#3B82F6', '<path d="M22.5 20.5h-12a3.5 3.5 0 0 1-.5-7 5 5 0 0 1 9.6-1.2 3.8 3.8 0 0 1 2.9 8.2Z"/>'),
	'me.com': APPLE_SVG,
	'mac.com': APPLE_SVG,
	'music.apple.com': monogram('#FA243C', 'AM'),
	'tv.apple.com': APPLE_SVG,

	// Developer & Cloud
	'github.com': GITHUB_SVG,
	'gitlab.com': GITLAB_SVG,
	'gitee.com': monogram('#C71D23', 'G'),
	'bitbucket.org': monogram('#0052CC', 'B'),
	'aws.amazon.com': AWS_SVG,
	'amazonaws.com': AWS_SVG,
	'amazon.com': AMAZON_SVG,
	'amazon.in': AMAZON_SVG,
	'primevideo.com': AMAZON_SVG,
	'cloudflare.com': CLOUDFLARE_SVG,
	'docker.com': DOCKER_SVG,
	'vercel.com': svgBadge('#111827', '<path d="M16 9 24.5 23H7.5L16 9Z"/>'),
	'netlify.com': monogram('#00C7B7', 'N', { color: '#0f172a' }),
	'supabase.com': monogram('#3ECF8E', 'S', { color: '#0f172a' }),
	'digitalocean.com': monogram('#0080FF', 'DO'),
	'vultr.com': monogram('#007BFC', 'V'),
	'linode.com': monogram('#00A95C', 'L'),
	'oracle.com': ORACLE_SVG,
	'npmjs.com': monogram('#CB3837', 'npm'),
	'pypi.org': monogram('#3775A9', 'Py'),
	'tailscale.com': monogram('#242424', 'TS'),
	'heroku.com': monogram('#430098', 'H'),
	'railway.app': monogram('#0B0D0E', 'RW'),
	'render.com': monogram('#46E3B7', 'R', { color: '#0f172a' }),
	'fly.io': monogram('#7B3FE4', 'Fly'),

	// AI platforms
	'openai.com': OPENAI_SVG,
	'anthropic.com': monogram('#D97757', 'A'),
	'x.ai': XAI_SVG,
	'deepseek.com': monogram('#4D6BFE', 'DS'),
	'cursor.com': monogram('#18181b', 'CR'),
	'perplexity.ai': monogram('#20808D', 'PX'),
	'huggingface.co': monogram('#FFD21E', 'HF', { color: '#1f2937' }),
	'midjourney.com': monogram('#1E293B', 'MJ'),

	// Social & Communication
	'x.com': X_SVG,
	'twitter.com': X_SVG,
	'discord.com': DISCORD_SVG,
	'telegram.org': TELEGRAM_SVG,
	'facebook.com': monogram('#1877F2', 'f'),
	'meta.com': monogram('#0866FF', 'M'),
	'instagram.com': monogram('#E4405F', 'IG'),
	'reddit.com': monogram('#FF4500', 'r/'),
	'linkedin.com': monogram('#0A66C2', 'in'),
	'slack.com': monogram('#4A154B', '#'),
	'zoom.us': monogram('#0B5CFF', 'Z'),
	'whatsapp.com': monogram('#25D366', 'WA'),
	'threads.net': monogram('#111827', '@'),
	'bsky.app': monogram('#1185FE', 'BS'),

	// China & NAS services
	'alibabacloud.com': ALIYUN_SVG,
	'aliyun.com': ALIYUN_SVG,
	'alibaba.com': ALIYUN_SVG,
	'cloud.tencent.com': TENCENT_CLOUD_SVG,
	'tencent.com': TENCENT_CLOUD_SVG,
	'huaweicloud.com': HUAWEI_CLOUD_SVG,
	'wechat.com': WECHAT_SVG,
	'work.weixin.qq.com': monogram('#2A82E4', '企微'),
	'wecom.cn': monogram('#2A82E4', '企微'),
	'alipay.com': monogram('#1677FF', '支'),
	'qq.com': monogram('#12B7F5', 'QQ'),
	'foxmail.com': monogram('#1D63ED', 'FM'),
	'163.com': monogram('#D43C33', '163'),
	'126.com': monogram('#D43C33', '126'),
	'yeah.net': monogram('#D43C33', 'Y'),
	'baidu.com': monogram('#2932E1', '度'),
	'taobao.com': monogram('#FF5000', '淘'),
	'tmall.com': monogram('#FF0036', '猫'),
	'jd.com': monogram('#E1251B', '京东'),
	'bilibili.com': monogram('#FB7299', 'B'),
	'douyin.com': monogram('#111827', '抖'),
	'tiktok.com': monogram('#111827', 'TT'),
	'xiaohongshu.com': monogram('#FF2442', '红'),
	'feishu.cn': monogram('#3370FF', '飞'),
	'larksuite.com': monogram('#3370FF', 'L'),
	'dingtalk.com': monogram('#007FFF', '钉'),
	'zhihu.com': monogram('#056DE8', '知'),
	'weibo.com': monogram('#E6162D', '微'),
	'synology.com': monogram('#111827', 'SYN'),
	'ugreen.com': monogram('#00A859', 'UG'),
	'linux.do': monogram('#1E293B', 'LD'),
	'v2ex.com': monogram('#333344', 'V2'),

	// Entertainment & Gaming
	'netflix.com': monogram('#E50914', 'N'),
	'spotify.com': monogram('#1DB954', 'SP'),
	'twitch.tv': monogram('#9146FF', 'Tw'),
	'steampowered.com': STEAM_SVG,
	'epicgames.com': monogram('#2A2A2A', 'EG'),
	'blizzard.com': monogram('#00AEFF', 'BZ'),
	'playstation.com': monogram('#003791', 'PS'),
	'xbox.com': monogram('#107C10', 'XB'),
	'nintendo.com': monogram('#E60012', 'N'),

	// Finance & Crypto
	'paypal.com': monogram('#003087', 'PP'),
	'stripe.com': monogram('#635BFF', 'S'),
	'binance.com': monogram('#F0B90B', 'BN', { color: '#18181b' }),
	'okx.com': monogram('#111827', 'OKX'),
	'coinbase.com': monogram('#0052FF', 'CB'),
	'bitget.com': monogram('#00F0FF', 'BG', { color: '#0f172a' }),
	'bybit.com': monogram('#F7A600', 'BB', { color: '#18181b' }),
	'gate.io': monogram('#17E6A1', 'GT', { color: '#0f172a' }),
	'kraken.com': monogram('#5741D9', 'K'),

	// Productivity, Security & Email
	'bitwarden.com': BITWARDEN_SVG,
	'1password.com': monogram('#0A2D4D', '1P'),
	'proton.me': PROTON_SVG,
	'protonmail.com': PROTON_SVG,
	'yahoo.com': monogram('#6001D2', 'Y!'),
	'yahoo.co.jp': monogram('#FF0033', 'Y!'),
	'yandex.com': monogram('#FC3F1D', 'Y'),
	'yandex.ru': monogram('#FC3F1D', 'Y'),
	'notion.so': monogram('#111827', 'N'),
	'figma.com': monogram('#0ACF83', 'Fg'),
	'dropbox.com': monogram('#0061FF', 'DB'),
	'atlassian.com': monogram('#0052CC', 'AT'),
	'namecheap.com': monogram('#DE3723', 'NC'),
	'godaddy.com': monogram('#1BDBDB', 'GD', { color: '#0f172a' }),
	'porkbun.com': monogram('#EF787B', 'PB'),
	'spaceship.com': monogram('#2563EB', 'SS'),
};

/**
 * Lookup an offline built-in SVG icon for a domain (supports subdomain & family alias fallback).
 * @param {string} rawDomain
 * @returns {string|null}
 */
export function getBuiltinIconSvg(rawDomain) {
	const domain = String(rawDomain || '')
		.toLowerCase()
		.replace(/^\.+|\.+$/g, '');
	if (!domain) {
		return null;
	}

	if (Object.prototype.hasOwnProperty.call(BUILTIN_ICONS, domain)) {
		return BUILTIN_ICONS[domain];
	}

	const labels = domain.split('.');
	for (let index = 1; index <= labels.length - 2; index++) {
		const candidate = labels.slice(index).join('.');
		if (Object.prototype.hasOwnProperty.call(BUILTIN_ICONS, candidate)) {
			return BUILTIN_ICONS[candidate];
		}
	}

	const familyDomain = SERVICE_FAMILY_ALIASES[domain];
	if (familyDomain && Object.prototype.hasOwnProperty.call(BUILTIN_ICONS, familyDomain)) {
		return BUILTIN_ICONS[familyDomain];
	}

	return null;
}
