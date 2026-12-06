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
		<!-- Rabbit-ear antenna, drawn flat in vector style, like an old CRT set's. -->
		<svg class="antenna" viewBox="0 0 48 28" aria-hidden="true">
			<g stroke="#5c636a" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
				<path d="M22 24 L9 5" stroke-width="3.2" />
				<path d="M26 24 L39 5" stroke-width="3.2" />
				<path d="M22 24 L9 5" stroke="#c9ced4" stroke-width="2.2" />
				<path d="M26 24 L39 5" stroke="#c9ced4" stroke-width="2.2" />
				<circle cx="9" cy="5" r="2.6" fill="#e4e8ec" />
				<circle cx="39" cy="5" r="2.6" fill="#e4e8ec" />
				<path d="M15 28 A9 7 0 0 1 33 28 Z" fill="#9aa1a8" />
				<path d="M19.5 26 A4.5 3.5 0 0 1 25 22.6" fill="none" stroke="#e4e8ec" stroke-width="1.5" />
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
	/* The antenna stands on the top edge, centred. */
	.antenna {
		position: absolute;
		bottom: 100%;
		left: 50%;
		width: 48px;
		height: 28px;
		margin-left: -24px;
		margin-bottom: -1px;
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
