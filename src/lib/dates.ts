const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Parses "Nov 2025" or "Present" into a Date at the start of that month. */
export function parseMonth(value: string, now = new Date()): Date {
	if (value.toLowerCase() === 'present') return now;
	const [mon, year] = value.trim().split(/\s+/);
	const month = MONTHS.indexOf(mon.slice(0, 3).toLowerCase());
	return new Date(Number(year), Math.max(month, 0), 1);
}

/** Inclusive month count between two "Mon YYYY" values, e.g. "1 yr 2 mo". */
export function duration(start: string, end: string): string {
	const a = parseMonth(start);
	const b = parseMonth(end);
	const months = Math.max(1, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + 1);
	const years = Math.floor(months / 12);
	const rest = months % 12;
	return [years && `${years} yr`, rest && `${rest} mo`].filter(Boolean).join(' ');
}
