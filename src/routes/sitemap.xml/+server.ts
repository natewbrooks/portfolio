const PAGES = [
	{ path: '/', priority: '1.0' },
	{ path: '/cv', priority: '0.8' },
	{ path: '/mail', priority: '0.5' }
];

export const GET = ({ url }: { url: URL }) =>
	new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map(
			(p) => `  <url><loc>${url.origin}${p.path}</loc><changefreq>monthly</changefreq><priority>${p.priority}</priority></url>`
		).join('\n')}\n</urlset>\n`,
		{ headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=86400' } }
	);
