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
	<!-- Styled as a TV remote: a bevelled body with an IR light that blinks on any
	     press, rubber keys with hard shadows, and the current page's key held
	     down with its icon glowing like phosphor. -->
	<div class="remote relative flex items-stretch gap-1.5 rounded-2xl p-2 pt-3">
		<span class="ir" aria-hidden="true"></span>
		{#each tabs as { activeIcon: ActiveIcon, name, colorClass, getIsActive, onClick, getAriaLabel }}
			{@const active = getIsActive()}
			<button
				type="button"
				onclick={onClick}
				aria-label={getAriaLabel()}
				aria-current={active ? 'page' : undefined}
				data-umami-event="nav-click"
				data-umami-event-tab={name}
				class={`key relative flex min-w-16 flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-xs ${colorClass}`}
				class:on={active}
			>
				<ActiveIcon class="glyph h-5 w-5" />
				<span>{name}</span>
			</button>
		{/each}
		<span class="divider my-1.5 w-px" aria-hidden="true"></span>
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
		   on an old CRT set (light walnut here, cream in light mode). */
		--key-top: #6b4e3a;
		--key-bot: #563e2e;
		--key-down: #432f22;
		--key-ridge: #34241a;
		background: linear-gradient(180deg, #4a2e1f 0%, #3a2316 50%, #2a1810 100%);
		border: 1px solid rgb(255 255 255 / 0.12);
		box-shadow: 0 4px 0 rgb(0 0 0 / 0.45);
	}
	:global(html[data-palette='paper']) .remote {
		--key-top: #faf5ec;
		--key-bot: #ebe2d2;
		--key-down: #ddd2bf;
		--key-ridge: #b9ab93;
	}
	/* On the walnut keys, labels are lifted toward white so they stay readable. */
	:global(html:not([data-palette='paper'])) .remote :global(.key) > span:last-child {
		color: color-mix(in srgb, currentColor 65%, #fff);
	}
	.divider {
		background: rgb(255 255 255 / 0.15);
	}
	/* Text that sits on the tray itself (the dial's label) stays light enough to
	   read on the brown in light mode too. */
	:global(html[data-palette='paper']) .remote > :global(button:not(.key)) {
		color: #93c5fd;
	}
	/* IR window: dark until a key is pressed, then a short red blink. */
	.ir {
		position: absolute;
		top: 4px;
		left: 50%;
		width: 18px;
		height: 3px;
		margin-left: -9px;
		border-radius: 9999px;
		background: #1a0e08;
		transition: background 0.4s ease, box-shadow 0.4s ease;
	}
	.remote:has(:global(button:active)) .ir {
		background: #ff4d4d;
		box-shadow: 0 0 6px #ff4d4d;
		transition: none;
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
	.key.on :global(.glyph) {
		filter: drop-shadow(0 0 4px currentColor);
	}
	@media (prefers-reduced-motion: reduce) {
		.remote :global(.key),
		.ir {
			transition: none;
		}
	}
</style>
