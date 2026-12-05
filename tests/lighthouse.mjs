// Lighthouse budgets for the built site: node tests/lighthouse.mjs [origin]
// Runs each page on Lighthouse's mobile and desktop settings and fails if any
// category drops below its floor.
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const origin = process.argv[2] || process.env.TEST_ORIGIN || 'http://localhost:3000';
const FLOORS = {
	mobile: { performance: 90, accessibility: 100, 'best-practices': 90, seo: 100 },
	desktop: { performance: 98, accessibility: 100, 'best-practices': 90, seo: 100 }
};
const dir = mkdtempSync(join(tmpdir(), 'lh-'));
let failed = false;

for (const path of ['/', '/cv', '/mail']) {
	for (const [form, floors] of Object.entries(FLOORS)) {
		const out = join(dir, `${form}${path.replace(/\W/g, '_')}.json`);
		execFileSync(
			'npx',
			[
				'--yes',
				'lighthouse@12',
				origin + path,
				'--quiet',
				'--output=json',
				`--output-path=${out}`,
				'--chrome-flags=--headless=new --no-sandbox',
				...(form === 'desktop' ? ['--preset=desktop'] : [])
			],
			{ stdio: 'inherit', env: process.env }
		);
		const report = JSON.parse(readFileSync(out, 'utf8'));
		const scores = Object.fromEntries(
			Object.entries(report.categories).map(([id, c]) => [id, Math.round(c.score * 100)])
		);
		const lcp = report.audits['largest-contentful-paint'].displayValue;
		const cls = report.audits['cumulative-layout-shift'].displayValue;
		const misses = Object.entries(floors).filter(([id, min]) => scores[id] < min);
		failed ||= misses.length > 0;
		console.log(
			`${misses.length ? 'FAIL' : 'ok  '}  ${path.padEnd(6)} ${form.padEnd(8)}`,
			Object.entries(scores).map(([id, s]) => `${id} ${s}`).join(' · '),
			`· LCP ${lcp} · CLS ${cls}`,
			misses.length ? `  (below floor: ${misses.map(([id]) => id).join(', ')})` : ''
		);
	}
}

process.exit(failed ? 1 : 0);
