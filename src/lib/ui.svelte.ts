import { DEFAULT_PALETTE } from './themes';

// Every design idea is a switchable variant so options can be compared in the
// real app: append ?lab to the URL for the switcher panel, or set any key
// directly, e.g. /?bio=fade&stack=row&crt=full&palette=ember
export const variantOptions = {
	bio: { fade: 'fade out', blur: 'fade + blur', full: 'full text' },
	stack: { off: 'no tech filter', row: 'tech chips in projects', menu: 'tech dropdown in projects' },
	crt: { off: 'no CRT', subtle: 'subtle CRT', full: 'full CRT' },
	reveal: { on: 'scroll reveal', off: 'no motion' }
} as const;

export type Variants = { [K in keyof typeof variantOptions]: keyof (typeof variantOptions)[K] };

export const recommended: Variants = {
	bio: 'blur',
	stack: 'off',
	crt: 'subtle',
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
	syncRootClasses();
}

function syncRootClasses() {
	const root = document.documentElement;
	root.classList.toggle('no-reveal', ui.v.reveal === 'off');
	root.classList.remove('crt-subtle', 'crt-full');
	if (ui.v.crt !== 'off') root.classList.add(`crt-${ui.v.crt}`);
}

export function setVariant<K extends keyof Variants>(key: K, value: Variants[K]) {
	ui.v[key] = value;
	const url = new URL(window.location.href);
	url.searchParams.set(key, String(value));
	history.replaceState(history.state, '', url);
	syncRootClasses();
}
