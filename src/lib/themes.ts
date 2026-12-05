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
		name: 'midnight',
		scheme: 'dark',
		colors: {
			darkest: '#1f1f1f',
			dark: '#2a2c2d',
			black: '#2a2c2d',
			light: '#31353a',
			white: '#e6e6e6',
			orange: '#ffb86c',
			pink: '#ff75b5',
			purple: '#b084eb',
			green: '#19f9d8',
			blue: '#45a9f9'
		}
	},
	{
		id: 'ember',
		name: 'ember',
		scheme: 'dark',
		colors: {
			darkest: '#1c1915',
			dark: '#29241e',
			black: '#29241e',
			light: '#3a3229',
			white: '#ecdfc6',
			orange: '#f6a945',
			pink: '#ef7a6a',
			purple: '#d39bc0',
			green: '#b5c46a',
			blue: '#85b8aa'
		}
	},
	{
		id: 'frost',
		name: 'frost',
		scheme: 'dark',
		colors: {
			darkest: '#12161e',
			dark: '#1a202c',
			black: '#1a202c',
			light: '#263042',
			white: '#dce3ef',
			orange: '#f0cf8c',
			pink: '#f592b4',
			purple: '#b6a4f5',
			green: '#8de6cc',
			blue: '#7ab8ff'
		}
	},
	{
		id: 'phosphor',
		name: 'phosphor',
		scheme: 'dark',
		colors: {
			darkest: '#0a0f0b',
			dark: '#121a14',
			black: '#121a14',
			light: '#1c2a1f',
			white: '#c9f2d2',
			orange: '#ffcf66',
			pink: '#5cf2a0',
			purple: '#9de8c0',
			green: '#39ff8c',
			blue: '#6ce6d8'
		}
	},
	{
		id: 'paper',
		name: 'paper',
		scheme: 'light',
		colors: {
			darkest: '#f5f1e8',
			dark: '#e8e2d4',
			black: '#e8e2d4',
			light: '#dcd4c2',
			white: '#26231f',
			orange: '#c25a0a',
			pink: '#c0216a',
			purple: '#7340d6',
			green: '#0d806a',
			blue: '#1e66c9'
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
