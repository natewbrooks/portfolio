<script lang="ts">
	import { applyPalette } from '$lib/themes';
	import { ui } from '$lib/ui.svelte';

	// Dark / light switch: the moon spins out as the sun spins in. Transforms
	// and opacity only, so every engine animates it the same way.
	let { variant = 'inline' }: { variant?: 'inline' | 'dock' } = $props();

	const dark = $derived(ui.palette !== 'paper');

	// The new palette is revealed by a hard-edged circle growing out of the
	// top-right corner (View Transitions). Browsers without them, and people who
	// ask for less motion, get an instant swap: no colour fade, so nothing on the
	// page is caught half-way between palettes.
	function toggle() {
		const next = dark ? 'paper' : 'midnight';
		const swap = () => (ui.palette = applyPalette(next));
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!document.startViewTransition || reduce) return swap();
		const transition = document.startViewTransition(swap);
		transition.ready.catch(() => {}).then(() => {
			const w = window.innerWidth;
			const h = window.innerHeight;
			const r = Math.hypot(w, h);
			document.documentElement.animate(
				{ clipPath: [`circle(0px at ${w}px 0px)`, `circle(${r}px at ${w}px 0px)`] },
				{ duration: 800, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' }
			);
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
	class={variant === 'dock'
		? 'flex min-w-14 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-xs text-orange opacity-80'
		: 'flex items-center gap-1.5 py-1 text-sm text-orange'}
>
	<svg viewBox="0 0 24 24" class="theme-icon h-5 w-5" aria-hidden="true">
		<path class="moon" fill="currentColor" d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.8 6.8 0 0 0 10.7 10.7z" />
		<g class="sun" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round">
			<circle cx="12" cy="12" r="4.2" stroke="none" />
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
	<!-- Icon and label follow html[data-palette], which is set before first paint,
	     so they are right on the first frame without waiting for scripts. -->
	<span class="label-dark">dark</span><span class="label-light">light</span>
</button>

<style>
	/* Lifted out of the page snapshot during the circle reveal, so the swap
	   plays in step with it wherever the button sits. */
	.theme-icon {
		view-transition-name: theme-icon;
		overflow: visible;
	}
	/* The moon spins away as the sun spins in (and back). Each shape stays
	   whole, scaled about the centre, so nothing is ever cut off mid-way. */
	.moon,
	.sun {
		transform-box: view-box;
		transform-origin: 12px 12px;
		transition:
			transform 0.8s cubic-bezier(0.65, 0, 0.35, 1),
			opacity 0.8s cubic-bezier(0.65, 0, 0.35, 1);
	}
	.sun {
		transform: rotate(-120deg) scale(0.3);
		opacity: 0;
	}
	.label-light {
		display: none;
	}
	:global(html[data-palette='paper']) .moon {
		transform: rotate(120deg) scale(0.3);
		opacity: 0;
	}
	:global(html[data-palette='paper']) .sun {
		transform: none;
		opacity: 1;
	}
	:global(html[data-palette='paper']) .label-dark {
		display: none;
	}
	:global(html[data-palette='paper']) .label-light {
		display: inline;
	}
	@media (prefers-reduced-motion: reduce) {
		.moon,
		.sun {
			transition: none;
		}
	}
</style>
