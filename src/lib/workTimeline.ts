import { workExperience } from './types/work';
import { education } from './types/education';
import { parseMonth, duration } from './dates';

export const COLOR = {
	purple: { text: 'text-purple', border: 'border-purple', bg: 'bg-purple' },
	pink: { text: 'text-pink', border: 'border-pink', bg: 'bg-pink' },
	orange: { text: 'text-orange', border: 'border-orange', bg: 'bg-orange' },
	blue: { text: 'text-blue', border: 'border-blue', bg: 'bg-blue' },
	green: { text: 'text-green', border: 'border-green', bg: 'bg-green' }
} as const;

export type FlatRole = {
	id: string;
	company: string;
	url?: string;
	color: (typeof COLOR)[keyof typeof COLOR];
	title: string;
	start: string;
	end: string;
	description: string;
	current: boolean;
	length: string;
};

export const roles: FlatRole[] = workExperience.flatMap((w, wi) =>
	w.roles.map((r, ri) => ({
		id: `role-${wi}-${ri}`,
		company: w.company,
		url: w.url,
		color: COLOR[w.colorClass as keyof typeof COLOR],
		title: r.title,
		start: r.date.start,
		end: r.date.end,
		description: r.description,
		current: r.date.end === 'Present',
		length: duration(r.date.start, r.date.end)
	}))
);

/** "Jun 2026" → "jun 2026", "Present" → "now" */
export const fmt = (d: string) => (d === 'Present' ? 'now' : d.toLowerCase());

// Shared axis for the time-scaled strip.
const now = new Date();
const schoolStart = education.length ? parseMonth(education[0].startDate) : now;
export const axisStart = new Date(schoolStart.getFullYear(), 0, 1);
export const axisEnd = new Date(now.getFullYear(), now.getMonth() + 4, 1);
const span = axisEnd.getTime() - axisStart.getTime();
export const pct = (d: Date) => ((d.getTime() - axisStart.getTime()) / span) * 100;
export const nowPct = pct(now);
export const years = Array.from(
	{ length: axisEnd.getFullYear() - axisStart.getFullYear() + 1 },
	(_, i) => axisStart.getFullYear() + i
).filter((y) => pct(new Date(y, 0, 1)) < 100);

export function bar(start: string, end: string) {
	const a = pct(parseMonth(start));
	// Bars end at the start of their end month so back-to-back roles sharing a
	// handoff month ("May 2024") sit side by side instead of overlapping.
	const b = end === 'Present' ? nowPct : pct(parseMonth(end));
	return { left: a, width: Math.max(b - a, 1.2) };
}
