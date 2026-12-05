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
			darkest: '#25242b',
			dark: '#302f37',
			black: '#302f37',
			light: '#393841',
			white: '#e6e6e6',
			orange: '#ffb86c',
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
		// Cream rather than white, to cut glare. Every text level (including
		// the dimmed /60 ones) and accent keeps at least 4.5:1 contrast.
		colors: {
			darkest: '#efe7d6',
			dark: '#e7ddc8',
			black: '#e7ddc8',
			light: '#dcd1ba',
			white: '#120f0b',
			orange: '#984a0c',
			pink: '#a3275c',
			purple: '#6442aa',
			green: '#256b51',
			blue: '#285c9b'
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
	document.documentElement.dataset.palette = palette.id;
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
