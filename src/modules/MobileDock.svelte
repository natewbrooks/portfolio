<script lang="ts">
	import type { Component } from 'svelte';
	import ThemeToggle from './ThemeToggle.svelte';
	import { palettes } from '$lib/themes';
	import IconHouse from '~icons/ph/house-bold';
	import IconFile from '~icons/ph/file-text-bold';
	import IconEnvelope from '~icons/ph/envelope-simple-bold';

	type Tab = {
		activeIcon: Component;
		name: string;
		colorClass: string;
		getIsActive: () => boolean;
		onClick: () => void;
		getAriaLabel: () => string;
	};

	let { tabs }: { tabs: Tab[] } = $props();

	// Always in view; the page has extra room at the bottom to scroll past it.

	/** The remote carves bolder outline Phosphor glyphs. */
	const KEY_ICON: Record<string, Component> = { home: IconHouse, resume: IconFile, email: IconEnvelope };

	/** The remote keeps the dark palette's paint colors in both themes. */
	const darkColors = Object.entries(palettes[0].colors)
		.map(([k, v]) => `--color-${k}:${v}`)
		.join(';');
</script>

<nav
	aria-label="Main navigation"
	class="dock fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 md:hidden"
>
	<!-- Styled as a TV remote: a wooden body, keys with carved icons and hard
	     shadows, and the current page's key held down. -->
	<div class="remote relative flex items-center gap-2 rounded-2xl p-2" style={darkColors}>
		{#each tabs as { activeIcon: ActiveIcon, name, colorClass, getIsActive, onClick, getAriaLabel }}
			{@const active = getIsActive()}
			{@const Glyph = KEY_ICON[name] ?? ActiveIcon}
			<button
				type="button"
				onclick={onClick}
				aria-label={getAriaLabel()}
				aria-current={active ? 'page' : undefined}
				data-umami-event="nav-click"
				data-umami-event-tab={name}
				class="key relative grid h-12 w-16 place-items-center overflow-hidden rounded-lg pb-1.5"
				class:on={active}
			>
				<Glyph class="glyph h-7 w-7" />
				<!-- A painted stripe in the tab's color. The key's bottom padding covers it, so the icon centers between the stripe and the top. -->
				<span
					class="stripe"
					style:background={`var(--color-${colorClass.match(/text-(\w+)/)?.[1] ?? 'white'})`}
					aria-hidden="true"
				></span>
			</button>
		{/each}
		<ThemeToggle variant="dock" />
	</div>
</nav>

<style>
	.dock {
		padding-bottom: max(0.75rem, env(safe-area-inset-bottom));
	}
	/* The tray is a rich dark brown in both themes, like a wood-grain set. */
	.remote {
		/* Key faces: lighter wood than the tray, like the manual controls
		   on an old CRT set; the same in both themes. */
		--key-top: #8c6b50;
		--key-bot: #735740;
		--key-down: #634a36;
		/* Icons are carved into the wood: dark brown with a hard light edge below. */
		--carve: #2b1a10;
		/* Wood grain: fractal noise stretched along the board, drawn as dark streaks
		   over the base color. Coarse on the tray, finer on the keys. */
		--grain-tray: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='160'%3E%3Cfilter id='g' color-interpolation-filters='sRGB'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.006 0.22' numOctaves='3' seed='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.1  0 0 0 0 0.05  0 0 0 0 0.02  0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='100%' height='100%' filter='url(%23g)'/%3E%3C/svg%3E");
		--grain-key: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='96'%3E%3Cfilter id='g' color-interpolation-filters='sRGB'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.012 0.3' numOctaves='3' seed='11' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.16  0 0 0 0 0.09  0 0 0 0 0.05  0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%' height='100%' filter='url(%23g)'/%3E%3C/svg%3E");
		background: var(--grain-tray), linear-gradient(180deg, #4a2e1f 0%, #3a2316 50%, #2a1810 100%);
		background-size:
			400px 160px,
			auto;
		border: 1px solid rgb(255 255 255 / 0.12);
		/* Solid, so it reads the same black over the light page as over the dark one. */
		box-shadow: 0 4px 0 #0a0604;
	}
	.stripe {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 3px;
		height: 3px;
	}
	/* Rubber keys with hard, cartoon-style shadows (no blur): raised, and pushed
	   down onto their shadow while held or for the current page. A press bottoms
	   out fast; a release springs back up past rest (--spring overshoots ~33%)
	   before settling, like a rubber dome. */
	.remote {
		--spring: cubic-bezier(0.25, 2.2, 0.5, 1);
	}
	.remote :global(.key) {
		background: var(--grain-key), linear-gradient(180deg, var(--key-top), var(--key-bot));
		background-size:
			160px 96px,
			auto;
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.18),
			0 3px 0 rgb(0 0 0 / 0.5);
		transition:
			transform 0.4s var(--spring),
			box-shadow 0.4s var(--spring);
	}
	/* The theme key latches: it stays pushed in while light mode is on. Driven by
	   html[data-palette], so it is right on first paint. */
	.remote :global(.key:active),
	.remote :global(.key.on),
	:global(html:is([data-palette='paper']:not(.theme-swap), .theme-swap:not([data-palette='paper']))) .remote :global(.key.latch) {
		transition-duration: 0.06s;
		transition-timing-function: ease-in;
		transform: translateY(2px);
		background: var(--grain-key), var(--key-down);
		background-size:
			160px 96px,
			auto;
		box-shadow:
			inset 0 1px 0 rgb(0 0 0 / 0.15),
			0 1px 0 rgb(0 0 0 / 0.5);
	}
	.remote :global(.key) {
		color: var(--carve);
	}
	.remote :global(.key svg) {
		filter: drop-shadow(0 1px 0 rgb(255 255 255 / 0.28));
	}
	@media (prefers-reduced-motion: reduce) {
		.remote :global(.key) {
			transition: none;
		}
	}
</style>
