import { building } from '$app/environment';
import type { Handle } from '@sveltejs/kit';
import { brotliCompress, gzip, constants } from 'node:zlib';
import { promisify } from 'node:util';
import { warmActivity } from '$lib/server/activity';
import { serveApp } from '$lib/server/apps';

// Fill the activity cache at startup and keep it fresh, so page requests
// almost never wait on Spotify or GitHub.
if (!building) {
	warmActivity();
	setInterval(warmActivity, 20_000).unref?.();
}

const br = promisify(brotliCompress);
const gz = promisify(gzip);
const COMPRESSIBLE = /^(text\/|application\/(json|javascript|xml))/;

// adapter-node serves built assets precompressed, but rendered pages and API
// responses go out raw. Compress them here (brotli where accepted): the home
// page drops from ~140 KB to ~25 KB on the wire.
export const handle: Handle = async ({ event, resolve }) => {
	const response = (await serveApp(event.request)) ?? (await resolve(event));
	const type = response.headers.get('content-type') ?? '';
	const accept = event.request.headers.get('accept-encoding') ?? '';
	if (
		!COMPRESSIBLE.test(type) ||
		response.status === 206 ||
		response.headers.has('content-encoding') ||
		!response.body ||
		!/\b(br|gzip)\b/.test(accept)
	) {
		return response;
	}
	const body = Buffer.from(await response.arrayBuffer());
	if (body.byteLength < 1024) return new Response(body, response);
	const useBr = /\bbr\b/.test(accept);
	const encoded = useBr
		? await br(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } })
		: await gz(body, { level: 6 });
	const headers = new Headers(response.headers);
	headers.set('content-encoding', useBr ? 'br' : 'gzip');
	headers.set('content-length', String(encoded.byteLength));
	headers.append('vary', 'Accept-Encoding');
	return new Response(encoded, { status: response.status, statusText: response.statusText, headers });
};
