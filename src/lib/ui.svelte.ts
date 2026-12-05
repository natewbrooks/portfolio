import { DEFAULT_PALETTE } from './themes';

// Every design idea is a switchable variant so options can be compared in the
// real app: append ?lab to the URL for the switcher panel, or set any key
// directly, e.g. /?work=rail&projects=grid&nav=tabs&palette=frost
export const variantOptions = {
	bio: { classic: 'full bio (current)', lead: 'short lead + read more' },
	work: {
		classic: 'vertical list (current)',
		gantt: 'time-scaled strip + list',
		rail: 'horizontal timeline'
	},
	projects: {
		classic: 'list + carousel (current)',
		gallery: 'horizontal card scroller',
		grid: 'filterable card grid'
	},
	nav: { tabs: 'header tabs (current)', dock: 'floating bottom dock' },
	reveal: { off: 'no motion (current)', on: 'scroll reveal' }
} as const;

export type Variants = { [K in keyof typeof variantOptions]: keyof (typeof variantOptions)[K] };

export const recommended: Variants = {
	bio: 'lead',
	work: 'rail',
	projects: 'gallery',
	nav: 'dock',
	reveal: 'on'
};

export const ui = $state({
	techFilter: '' as string,
	palette: DEFAULT_PALETTE as string,
	lab: false,
	v: { ...recommended } as Variants
});

export function readVariantsFromUrl(url: URL) {
	ui.lab = url.searchParams.has('lab');
	for (const key of Object.keys(variantOptions) as (keyof Variants)[]) {
		const value = url.searchParams.get(key);
		if (value && value in variantOptions[key]) (ui.v as Record<string, string>)[key] = value;
	}
	document.documentElement.classList.toggle('no-reveal', ui.v.reveal === 'off');
}

export function setVariant<K extends keyof Variants>(key: K, value: Variants[K]) {
	ui.v[key] = value;
	const url = new URL(window.location.href);
	url.searchParams.set(key, String(value));
	history.replaceState(history.state, '', url);
	if (key === 'reveal') document.documentElement.classList.toggle('no-reveal', value === 'off');
}
