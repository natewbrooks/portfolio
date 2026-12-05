// Dynamic so the sitemap URL matches whichever host serves the site.
export const GET = ({ url }: { url: URL }) =>
	new Response(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${url.origin}/sitemap.xml\n`, {
		headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'public, max-age=86400' }
	});
