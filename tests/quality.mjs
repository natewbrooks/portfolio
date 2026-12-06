// Quality gate for the built site. Start it first (`npm run build && node build`),
// then: node tests/quality.mjs [origin]. Exits non-zero on any failure.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = process.argv[2] || process.env.TEST_ORIGIN || 'http://localhost:3000';
const failures = [];
const check = async (name, fn) => {
	try {
		await fn();
		console.log(`  ok    ${name}`);
	} catch (error) {
		failures.push(name);
		console.log(`  FAIL  ${name}\n        ${String(error.message).split('\n')[0]}`);
	}
};

console.log(`Checking ${origin}`);

// --- Server-rendered HTML -------------------------------------------------------
const res = await fetch(origin + '/', { headers: { 'accept-encoding': 'br, gzip' } });
const html = await res.text();

await check('home page is compressed', () =>
	assert.match(res.headers.get('content-encoding') ?? '', /br|gzip/)
);
await check('activity strip is in the first HTML (no loading state)', () => {
	assert.match(html, /status-strip/);
	assert.match(html, /currently learning:/);
	assert.doesNotMatch(html, /Loading activity/);
});
await check('title, description, canonical', () => {
	assert.match(html, /<title>[^<]*nate w\. brooks[^<]*<\/title>/);
	assert.match(html, /<meta name="description" content="[^"]{70,}"/);
	assert.match(html, /<link rel="canonical" href="https?:\/\/[^"]+\/"/);
});
await check('Open Graph and Twitter cards', () => {
	for (const tag of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card'])
		assert.match(html, new RegExp(`(property|name)="${tag}"`), tag);
});
await check('Person structured data', () => {
	const ld = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
	assert.ok(ld, 'no JSON-LD');
	assert.equal(JSON.parse(ld[1])['@type'], 'Person');
});
await check('current roles count months up to today', () => {
	const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
	const now = new Date();
	const found = [...html.matchAll(/([a-z]{3}) (\d{4}) – present<\/span>\s*<span[^>]*>([^<]+)<\/span>/g)];
	assert.ok(found.length, 'no current role in the timeline');
	for (const [, mon, year, label] of found) {
		const months = (now.getFullYear() - Number(year)) * 12 + now.getMonth() - MONTHS.indexOf(mon) + 1;
		const y = Math.floor(months / 12);
		const m = months % 12;
		const want = [y && `${y} yr${y > 1 ? 's' : ''}`, m && `${m} mo${m > 1 ? 's' : ''}`].filter(Boolean).join(' ');
		assert.equal(label, want, `${mon} ${year}`);
	}
});
await check('robots.txt and sitemap.xml', async () => {
	const robots = await fetch(origin + '/robots.txt').then((r) => r.text());
	assert.match(robots, /Sitemap: http/);
	const sitemap = await fetch(origin + '/sitemap.xml').then((r) => r.text());
	assert.match(sitemap, /<loc>[^<]+\/cv<\/loc>/);
});
await check('share image is served', async () => {
	const og = await fetch(origin + '/og.png');
	assert.equal(og.status, 200);
});
await check('activity endpoint never errors', async () => {
	const r = await fetch(origin + '/api/activity');
	assert.equal(r.status, 200);
	await r.json();
});

// --- In the browser -------------------------------------------------------------
const browser = await chromium.launch(
	process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
);
const viewports = { desktop: { width: 1280, height: 800 }, phone: { width: 390, height: 844 } };

for (const path of ['/', '/cv', '/mail']) {
	for (const [label, viewport] of Object.entries(viewports)) {
		await check(`no layout shift on a slow connection: ${path} ${label}`, async () => {
			const context = await browser.newContext({ viewport });
			const page = await context.newPage();
			const cdp = await context.newCDPSession(page);
			await cdp.send('Network.enable');
			// Roughly "slow 4G": late fonts and images are where shifts hide.
			await cdp.send('Network.emulateNetworkConditions', {
				offline: false,
				latency: 150,
				downloadThroughput: (1.6 * 1024 * 1024) / 8,
				uploadThroughput: (750 * 1024) / 8
			});
			await page.addInitScript(() => {
				window.__cls = 0;
				new PerformanceObserver((list) => {
					for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__cls += entry.value;
				}).observe({ type: 'layout-shift', buffered: true });
			});
			await page.goto(origin + path, { waitUntil: 'commit' });
			await page.waitForLoadState('load', { timeout: 60_000 });
			await page.waitForTimeout(1500);
			const cls = await page.evaluate(() => window.__cls);
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth
			);
			await context.close();
			assert.ok(cls < 0.01, `CLS ${cls.toFixed(4)}`);
			assert.ok(overflow <= 0, `page scrolls sideways by ${overflow}px`);
		});
	}
}

await check('marquee is moving on first paint', async () => {
	const page = await browser.newPage({ viewport: viewports.phone });
	await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
	const x = () =>
		page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.marquee-copy')).transform).m41);
	const a = await x();
	await page.waitForTimeout(400);
	assert.notEqual(await x(), a);
	await page.close();
});

await browser.close();

if (failures.length) {
	console.log(`\n${failures.length} check(s) failed.`);
	process.exit(1);
}
console.log('\nAll checks passed.');
