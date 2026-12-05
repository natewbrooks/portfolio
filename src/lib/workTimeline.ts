import { workExperience } from './types/work';
import { duration } from './dates';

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
