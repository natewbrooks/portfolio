import { workExperience } from './types/work';
import { parseMonth } from './dates';

export const COLOR = {
	purple: { text: 'text-purple', border: 'border-purple', bg: 'bg-purple', css: 'var(--color-purple)' },
	pink: { text: 'text-pink', border: 'border-pink', bg: 'bg-pink', css: 'var(--color-pink)' },
	orange: { text: 'text-orange', border: 'border-orange', bg: 'bg-orange', css: 'var(--color-orange)' },
	blue: { text: 'text-blue', border: 'border-blue', bg: 'bg-blue', css: 'var(--color-blue)' },
	green: { text: 'text-green', border: 'border-green', bg: 'bg-green', css: 'var(--color-green)' }
} as const;

/** "Jun 2026" → "jun 2026", "Present" → "present" */
export const fmt = (d: string) => d.toLowerCase();

/** "1 yr 1 mo", "7 mos" (inclusive months) */
export function span(start: string, end: string): string {
	const a = parseMonth(start);
	const b = parseMonth(end);
	const months = Math.max(1, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + 1);
	const y = Math.floor(months / 12);
	const m = months % 12;
	const parts = [];
	if (y) parts.push(`${y} yr${y > 1 ? 's' : ''}`);
	if (m) parts.push(`${m} mo${m > 1 ? 's' : ''}`);
	return parts.join(' ');
}

export type Company = {
	company: string;
	url?: string;
	color: (typeof COLOR)[keyof typeof COLOR];
	start: string;
	end: string;
	current: boolean;
	roles: { title: string; start: string; end: string; description: string; current: boolean }[];
};

// One entry per company, roles newest first, like LinkedIn's grouped positions.
export const companies: Company[] = workExperience.map((w) => {
	const roles = w.roles.map((r) => ({
		title: r.title,
		start: r.date.start,
		end: r.date.end,
		description: r.description,
		current: r.date.end === 'Present'
	}));
	return {
		company: w.company,
		url: w.url,
		color: COLOR[w.colorClass as keyof typeof COLOR],
		start: roles[roles.length - 1].start,
		end: roles[0].end,
		current: roles.some((r) => r.current),
		roles
	};
});
