<script lang="ts">
	import { tick } from 'svelte';
	import { applyPalette } from '$lib/themes';
	import { ui } from '$lib/ui.svelte';

	// Dark / light switch: the moon spins out as the sun spins in. Transforms
	// and opacity only, so every engine animates it the same way.
	let { variant = 'inline' }: { variant?: 'inline' | 'dock' | 'icon' } = $props();

	const dark = $derived(ui.palette !== 'paper');

	// The new palette is revealed by a hard-edged circle growing out of the
	// top-right corner (View Transitions). Browsers without them, and people who
	// ask for less motion, get an instant swap.
	// The dock's dial turns (and its icon changes) before the reveal starts: the
	// page is frozen as a picture while the circle grows, so a turn started at the
	// same moment would only be seen once the circle reached the dock.
	let turning = $state(false);
	const TURN_MS = 350;

	async function toggle() {
		if (turning) return;
		const next = dark ? 'paper' : 'midnight';
		const swap = () => (ui.palette = applyPalette(next));
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!document.startViewTransition || reduce) return swap();
		if (variant === 'dock') {
			turning = true;
			await new Promise((r) => setTimeout(r, TURN_MS));
		}
		// The circle itself is a CSS animation (app.css), which every engine runs.
		document.startViewTransition(async () => {
			swap();
			turning = false;
			await tick();
		});
	}
</script>

<button
	type="button"
	onclick={toggle}
	aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
	aria-pressed={!dark}
	data-umami-event="theme-toggle"
	data-umami-event-to={dark ? 'light' : 'dark'}
	class:theme-icon-btn={variant === 'icon'}
	class:turning
	class={variant === 'dock'
		? 'flex min-w-14 flex-col items-center gap-0.5 px-1 text-xs text-blue'
		: 'flex items-center gap-1.5 py-1 text-sm text-blue'}
>
	{#if variant === 'dock'}
		<!-- A remote's turn dial: the ridged ring and its pointer turn half a
		     revolution on each press while the icon inside changes. -->
		<span class="dial" aria-hidden="true">
			<span class="ring"></span>
			<svg viewBox="0 0 24 24" class="theme-icon h-5 w-5" aria-hidden="true">
				<path class="moon" fill="currentColor" d="M21 14.3A9.2 9.2 0 1 1 9.7 3a8.6 8.6 0 0 0 11.3 11.3z" />
				<g class="sun" fill="currentColor" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
					<circle cx="12" cy="12" r="5" stroke="none" />
					<line x1="12" y1="2" x2="12" y2="4" />
					<line x1="12" y1="20" x2="12" y2="22" />
					<line x1="2" y1="12" x2="4" y2="12" />
					<line x1="20" y1="12" x2="22" y2="12" />
					<line x1="4.9" y1="4.9" x2="6.3" y2="6.3" />
					<line x1="17.7" y1="17.7" x2="19.1" y2="19.1" />
					<line x1="4.9" y1="19.1" x2="6.3" y2="17.7" />
					<line x1="17.7" y1="6.3" x2="19.1" y2="4.9" />
				</g>
			</svg>
		</span>
	{:else}
		<svg viewBox="0 0 24 24" class="theme-icon h-5 w-5" aria-hidden="true">
			<path class="moon" fill="currentColor" d="M21 14.3A9.2 9.2 0 1 1 9.7 3a8.6 8.6 0 0 0 11.3 11.3z" />
			<g class="sun" fill="currentColor" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
				<circle cx="12" cy="12" r="5" stroke="none" />
				<line x1="12" y1="2" x2="12" y2="4" />
				<line x1="12" y1="20" x2="12" y2="22" />
				<line x1="2" y1="12" x2="4" y2="12" />
				<line x1="20" y1="12" x2="22" y2="12" />
				<line x1="4.9" y1="4.9" x2="6.3" y2="6.3" />
				<line x1="17.7" y1="17.7" x2="19.1" y2="19.1" />
				<line x1="4.9" y1="19.1" x2="6.3" y2="17.7" />
				<line x1="17.7" y1="6.3" x2="19.1" y2="4.9" />
			</g>
		</svg>
	{/if}
	<!-- Icon and label follow html[data-palette], which is set before first paint,
	     so they are right on the first frame without waiting for scripts. -->
	{#if variant !== 'icon'}
		<span class="label-dark">dark</span><span class="label-light">light</span>
	{/if}
</button>

<style>
	.theme-icon {
		overflow: visible;
	}
	/* Dock dial: a round, ridged knob holding the icon. The ring (with its
	   pointer) turns half a revolution between modes; the icon stays upright and
	   morphs moon <-> sun. */
	.dial {
		position: relative;
		display: grid;
		place-items: center;
		width: 30px;
		height: 30px;
	}
	.ring {
		position: absolute;
		inset: 0;
		border-radius: 9999px;
		background:
			radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--color-white) 12%, var(--color-dark)) 0 58%, transparent 61%),
			repeating-conic-gradient(color-mix(in srgb, #000 30%, var(--color-dark)) 0 5deg, color-mix(in srgb, var(--color-white) 12%, var(--color-dark)) 5deg 10deg);
		box-shadow:
			0 2px 0 rgb(0 0 0 / 0.35),
			0 3px 6px rgb(0 0 0 / 0.25),
			inset 0 1px 0 rgb(255 255 255 / 0.1);
		transition: transform 0.6s cubic-bezier(0.34, 1.3, 0.64, 1);
	}
	.ring::after {
		content: '';
		position: absolute;
		top: 3px;
		left: 50%;
		width: 2px;
		height: 4px;
		margin-left: -1px;
		border-radius: 1px;
		background: currentColor;
		box-shadow: 0 0 3px currentColor;
	}
	:global(html[data-palette='paper']) .ring,
	.turning .ring {
		transform: rotate(180deg);
	}
	:global(html[data-palette='paper']) .turning .ring {
		transform: none;
	}
	/* While turning, the dial already shows the mode it is turning to. */
	.turning .moon,
	:global(html[data-palette='paper']) .turning .sun {
		transform: rotate(45deg) scale(0.7);
		opacity: 0;
	}
	.turning .sun,
	:global(html[data-palette='paper']) .turning .moon {
		transform: none;
		opacity: 1;
	}
	button:active .ring {
		box-shadow: inset 0 2px 4px rgb(0 0 0 / 0.4);
	}
	.dial .theme-icon {
		position: relative;
		width: 16px;
		height: 16px;
	}
	/* Moon and sun swap with a short fade and a slight turn. */
	.moon,
	.sun {
		transform-box: view-box;
		transform-origin: 12px 12px;
		transition:
			transform 0.28s ease,
			opacity 0.28s ease;
	}
	/* The dock shows the current mode (moon in dark, sun in light); the desktop
	   icon shows the mode a press switches to (sun in dark, moon in light). */
	.sun,
	.theme-icon-btn .moon {
		transform: rotate(-45deg) scale(0.7);
		opacity: 0;
	}
	.theme-icon-btn .sun {
		transform: none;
		opacity: 1;
	}
	.label-light {
		display: none;
	}
	/* Desktop icon-only switch: gold in dark mode, dark purple in light. */
	.theme-icon-btn {
		color: #f2c14e;
	}
	:global(html[data-palette='paper']) .theme-icon-btn {
		color: var(--color-purple);
	}
	:global(html[data-palette='paper']) .moon,
	:global(html[data-palette='paper']) .theme-icon-btn .sun {
		transform: rotate(45deg) scale(0.7);
		opacity: 0;
	}
	:global(html[data-palette='paper']) .sun,
	:global(html[data-palette='paper']) .theme-icon-btn .moon {
		transform: none;
		opacity: 1;
	}
	/* The dock's sun in light mode takes the name's colour. */
	:global(html[data-palette='paper']) button:not(.theme-icon-btn) .sun {
		color: var(--color-orange);
	}
	:global(html[data-palette='paper']) .label-dark {
		display: none;
	}
	:global(html[data-palette='paper']) .label-light {
		display: inline;
	}
	@media (prefers-reduced-motion: reduce) {
		.moon,
		.sun,
		.ring {
			transition: none;
		}
	}
</style>
