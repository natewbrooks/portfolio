<script lang="ts">
	import type { Component } from 'svelte';
	import ThemeToggle from './ThemeToggle.svelte';

	type Tab = {
		icon: Component;
		activeIcon: Component;
		name: string;
		colorClass: string;
		getIsActive: () => boolean;
		onClick: () => void;
		getAriaLabel: () => string;
	};

	let { tabs }: { tabs: Tab[] } = $props();

	// Always in view; the page has extra room at the bottom to scroll past it.
</script>

<nav
	aria-label="Main navigation"
	class="dock fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 md:hidden"
>
	<!-- Styled as a TV remote: a bevelled body with rabbit-ear antenna, wooden keys with carved icons and hard shadows, and the current
	     page's key held down. -->
	<div class="remote relative flex items-center gap-1.5 rounded-2xl p-2">
		<!-- A telescoping antenna off the top-right corner, drawn flat: plain
		     silver fills, no outlines or highlights. -->
		<svg class="antenna" viewBox="0 0 40 44" aria-hidden="true">
			<g transform="rotate(32 6 40)">
				<rect x="3" y="36" width="6" height="6" rx="1" fill="#7f868d" />
				<rect x="4.25" y="20" width="3.5" height="17" fill="#aeb4ba" />
				<rect x="4.75" y="8" width="2.5" height="13" fill="#bfc5ca" />
				<rect x="5.25" y="1" width="1.5" height="8" fill="#cdd2d6" />
				<circle cx="6" cy="1.5" r="2" fill="#cdd2d6" />
			</g>
		</svg>
		{#each tabs as { activeIcon: ActiveIcon, name, colorClass, getIsActive, onClick, getAriaLabel }}
			{@const active = getIsActive()}
			<button
				type="button"
				onclick={onClick}
				aria-label={getAriaLabel()}
				aria-current={active ? 'page' : undefined}
				data-umami-event="nav-click"
				data-umami-event-tab={name}
				class="key relative grid h-12 w-14 place-items-center overflow-hidden rounded-lg"
				class:on={active}
			>
				<ActiveIcon class="glyph h-7 w-7" />
				<!-- A painted stripe in the tab's colour, out of the flow so the icon stays centred. -->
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
		/* Key and dial faces: lighter wood than the tray, like the manual controls
		   on an old CRT set; the same in both themes. */
		--key-top: #8c6b50;
		--key-bot: #735740;
		--key-down: #634a36;
		--key-ridge: #4a3526;
		/* Icons are carved into the wood: dark brown with a hard light edge below. */
		--carve: #2b1a10;
		background: linear-gradient(180deg, #4a2e1f 0%, #3a2316 50%, #2a1810 100%);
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
		transition: filter 0.1s ease;
	}
	/* A held or current key sits pushed down in shadow, and its paint with it. */
	:global(.key:active) > .stripe,
	:global(.key.on) > .stripe {
		filter: brightness(0.72) saturate(0.9);
	}
	/* The antenna is mounted on the right side, near the top, and leans outward. */
	.antenna {
		position: absolute;
		bottom: calc(100% - 16px);
		right: -27px;
		width: 40px;
		height: 44px;
		pointer-events: none;
	}
	/* Rubber keys with hard, cartoon-style shadows (no blur): raised, and pushed
	   down onto their shadow while held or for the current page. */
	.remote :global(.key) {
		background: linear-gradient(180deg, var(--key-top), var(--key-bot));
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.18),
			0 3px 0 rgb(0 0 0 / 0.5);
		transition: transform 0.1s ease, box-shadow 0.1s ease;
	}
	.remote :global(.key:active),
	.remote :global(.key.on) {
		transform: translateY(2px);
		background: var(--key-down);
		box-shadow:
			inset 0 1px 0 rgb(0 0 0 / 0.15),
			0 1px 0 rgb(0 0 0 / 0.5);
	}
	.remote :global(.key),
	.remote :global(.dial) {
		color: var(--carve);
	}
	.remote :global(.key svg),
	.remote :global(.dial svg) {
		filter: drop-shadow(0 1px 0 rgb(255 255 255 / 0.28));
	}
	@media (prefers-reduced-motion: reduce) {
		.remote :global(.key) {
			transition: none;
		}
	}
</style>
