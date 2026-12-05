const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Parses "Nov 2025" or "Present" into a Date at the start of that month. */
export function parseMonth(value: string, now = new Date()): Date {
	if (value.toLowerCase() === 'present') return now;
	const [mon, year] = value.trim().split(/\s+/);
	const month = MONTHS.indexOf(mon.slice(0, 3).toLowerCase());
	return new Date(Number(year), Math.max(month, 0), 1);
}
