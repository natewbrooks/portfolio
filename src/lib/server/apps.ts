const PAGES = 'https://natewbrooks.github.io';
/** GitHub Pages sites, also served under this domain. The names match their repositories. */
const APPS = ['bombsnifferdle', 'Spark-Dating-App', 'dimf-autoposter', 'JOUST', 'chess', 'bombsniffer', 'termdle'];
/** Runs on its own server, so it only gets a short link. */
const CAPTION_CREATORS = 'https://caption-creators-production.up.railway.app';

const SENT = ['range', 'if-none-match', 'if-modified-since'];
const RETURNED = [
	'content-type',
	'content-length',
	'content-range',
	'accept-ranges',
	'cache-control',
	'etag',
	'last-modified'
];

const redirect = (location: string) => new Response(null, { status: 302, headers: { location } });
const pick = (headers: Headers, names: string[]) =>
	names.flatMap((name) => (headers.has(name) ? [[name, headers.get(name)!] as [string, string]] : []));

/** Answers requests for a hosted app. Returns nothing for any other path. */
export async function serveApp({ method, headers, url }: Request) {
	const { pathname, search } = new URL(url);
	const [, name, ...rest] = pathname.split('/');
	if (name.toLowerCase() === 'caption-creators') return redirect(CAPTION_CREATORS);

	const app = APPS.find((app) => app.toLowerCase() === name.toLowerCase());
	if (!app || !['GET', 'HEAD'].includes(method)) return;
	if (app !== name || !rest.length) return redirect(`/${app}/${rest.join('/')}${search}`);

	const response = await fetch(PAGES + pathname + search, {
		method,
		// Uncompressed, so that lengths and ranges stay true
		headers: [...pick(headers, SENT), ['accept-encoding', 'identity']]
	}).catch(() => null);
	if (!response) return new Response('This app is not reachable right now.', { status: 502 });
	return new Response(response.body, { status: response.status, headers: pick(response.headers, RETURNED) });
}
