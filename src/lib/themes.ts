// Palettes override the Tailwind color variables declared in app.css, so every
// existing `text-orange` / `bg-darkest` utility follows the active palette.
export type Palette = {
	id: string;
	name: string;
	scheme: 'dark' | 'light';
	colors: {
		darkest: string;
		dark: string;
		black: string;
		light: string;
		white: string;
		orange: string;
		pink: string;
		purple: string;
		green: string;
		blue: string;
	};
};

export const palettes: Palette[] = [
	{
		id: 'midnight',
		name: 'dark',
		scheme: 'dark',
		colors: {
			darkest: '#1f1f1f',
			dark: '#2a2c2d',
			black: '#2a2c2d',
			light: '#31353a',
			white: '#e6e6e6',
			orange: '#ffa24a',
			pink: '#ff75b5',
			purple: '#b084eb',
			green: '#19f9d8',
			blue: '#45a9f9'
		}
	},
	{
		id: 'paper',
		name: 'light',
		scheme: 'light',
		// Warm stone: an off-white that cuts glare, with deep accents. Every text level (including
		// the dimmed /60 ones) and accent keeps at least 4.5:1 contrast.
		colors: {
			darkest: '#f5f1ea',
			dark: '#ebe5da',
			black: '#ebe5da',
			light: '#dcd3c4',
			white: '#1c1917',
			orange: '#953211',
			pink: '#9d174d',
			purple: '#5b21b6',
			green: '#145f30',
			blue: '#1e40af'
		}
	}
];

export const DEFAULT_PALETTE = palettes[0].id;
export const PALETTE_STORAGE_KEY = 'nwb-palette';

export function paletteCss(): string {
	return palettes
		.slice(1)
		.map((p) => {
			const vars = Object.entries(p.colors)
				.map(([k, v]) => `--color-${k}:${v};`)
				.join('');
			return `html[data-palette="${p.id}"]{${vars}color-scheme:${p.scheme};}`;
		})
		.join('');
}

export function applyPalette(id: string) {
	const palette = palettes.find((p) => p.id === id) ?? palettes[0];
	const root = document.documentElement;
	// Swap colors at once: Firefox can play a color transition at the end of the
	// reveal, blinking the old palette (.palette-snap in app.css).
	root.classList.add('palette-snap');
	root.dataset.palette = palette.id;
	getComputedStyle(root).color;
	root.classList.remove('palette-snap');
	try {
		localStorage.setItem(PALETTE_STORAGE_KEY, palette.id);
	} catch {
		// Private mode: the palette still applies for this visit.
	}
	document
		.querySelector('meta[name="theme-color"]')
		?.setAttribute('content', palette.colors.darkest);
	return palette.id;
}
