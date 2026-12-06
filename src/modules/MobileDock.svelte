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
	     press, rubber keys with channel numbers, and the current page's key held
	     down with its icon glowing like phosphor. -->
	<div class="remote relative flex items-stretch gap-1.5 rounded-2xl p-2 pt-3">
		<span class="ir" aria-hidden="true"></span>
		{#each tabs as { activeIcon: ActiveIcon, name, colorClass, getIsActive, onClick, getAriaLabel }, i}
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
				data-ch={String(i + 1).padStart(2, '0')}
			>
				<ActiveIcon class="glyph h-5 w-5" />
				<span>{name}</span>
			</button>
		{/each}
		<span class="my-1.5 w-px bg-white/10" aria-hidden="true"></span>
		<ThemeToggle variant="dock" />
	</div>
</nav>

<style>
	.dock {
		padding-bottom: max(0.75rem, env(safe-area-inset-bottom));
	}
	.remote {
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--color-white) 7%, var(--color-dark)) 0%,
			var(--color-dark) 45%,
			color-mix(in srgb, #000 14%, var(--color-dark)) 100%
		);
		border: 1px solid color-mix(in srgb, var(--color-white) 12%, transparent);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.08),
			inset 0 -2px 0 rgb(0 0 0 / 0.25),
			0 10px 30px rgb(0 0 0 / 0.4);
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
		background: color-mix(in srgb, #000 55%, var(--color-dark));
		transition: background 0.4s ease, box-shadow 0.4s ease;
	}
	.remote:has(:global(button:active)) .ir {
		background: #ff4d4d;
		box-shadow: 0 0 6px #ff4d4d;
		transition: none;
	}
	/* Rubber keys: raised, and pressed in while held or for the current page. */
	.remote :global(.key) {
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--color-white) 9%, var(--color-dark)),
			color-mix(in srgb, var(--color-white) 3%, var(--color-dark))
		);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.08),
			0 2px 0 rgb(0 0 0 / 0.35),
			0 3px 6px rgb(0 0 0 / 0.2);
		transition: transform 0.12s ease, box-shadow 0.12s ease;
	}
	.remote :global(.key:active),
	.remote :global(.key.on) {
		transform: translateY(1px);
		background: color-mix(in srgb, #000 12%, var(--color-dark));
		box-shadow:
			inset 0 2px 4px rgb(0 0 0 / 0.45),
			0 1px 0 rgb(255 255 255 / 0.04);
	}
	.key.on :global(.glyph) {
		filter: drop-shadow(0 0 4px currentColor);
	}
	/* Channel number: drawn by CSS, as decoration rather than text. */
	.key[data-ch]::after {
		content: attr(data-ch);
		position: absolute;
		top: 2px;
		right: 4px;
		font-size: 8px;
		line-height: 1;
		opacity: 0.45;
		font-variant-numeric: tabular-nums;
	}
	@media (prefers-reduced-motion: reduce) {
		.remote :global(.key),
		.ir {
			transition: none;
		}
	}
</style>
