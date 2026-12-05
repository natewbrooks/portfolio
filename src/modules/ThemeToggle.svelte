<script lang="ts">
	import { applyPalette } from '$lib/themes';
	import { ui } from '$lib/ui.svelte';

	// Dark / light switch. One icon morphs between moon and sun: the rays spin
	// and shrink away as the disc grows, and a shadow slides in to carve the
	// crescent. Transforms only, so every engine animates it the same way.
	let { variant = 'inline' }: { variant?: 'inline' | 'dock' } = $props();

	// Stable across server and browser, unique per toggle on the page.
	const uid = $props.id();
	const id = `moon-${uid}`;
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
		<mask {id}>
			<rect width="24" height="24" fill="#fff" />
			<circle class="bite" cx="17" cy="7" r="6.5" fill="#000" />
		</mask>
		<circle class="disc" cx="12" cy="12" r="8.5" fill="currentColor" mask="url(#{id})" />
		<g class="rays" stroke="currentColor" stroke-width="2" stroke-linecap="round">
			<line x1="12" y1="1.5" x2="12" y2="3.5" />
			<line x1="12" y1="20.5" x2="12" y2="22.5" />
			<line x1="1.5" y1="12" x2="3.5" y2="12" />
			<line x1="20.5" y1="12" x2="22.5" y2="12" />
			<line x1="4.6" y1="4.6" x2="6" y2="6" />
			<line x1="18" y1="18" x2="19.4" y2="19.4" />
			<line x1="4.6" y1="19.4" x2="6" y2="18" />
			<line x1="18" y1="6" x2="19.4" y2="4.6" />
		</g>
	</svg>
	<!-- Icon and label follow html[data-palette], which is set before first paint,
	     so they are right on the first frame without waiting for scripts. -->
	<span class="label-dark">dark</span><span class="label-light">light</span>
</button>

<style>
	/* Lifted out of the page snapshot during the circle reveal, so the morph
	   plays in step with it wherever the button sits. */
	.theme-icon {
		view-transition-name: theme-icon;
	}
	.theme-icon * {
		transform-box: view-box;
		transform-origin: 12px 12px;
		transition: transform 0.8s cubic-bezier(0.34, 1.4, 0.64, 1), opacity 0.5s ease;
	}
	/* Dark: a full disc with the shadow over it, so a crescent; rays gone. */
	.disc {
		transform: scale(1);
	}
	.bite {
		transform: translate(0, 0);
	}
	.rays {
		transform: rotate(-90deg) scale(0.4);
		opacity: 0;
	}
	.label-light {
		display: none;
	}
	/* Light: small sun with rays; the shadow waits off to the top right. */
	:global(html[data-palette='paper']) .disc {
		transform: scale(0.6);
	}
	:global(html[data-palette='paper']) .bite {
		transform: translate(9px, -9px);
	}
	:global(html[data-palette='paper']) .rays {
		transform: rotate(0deg) scale(1);
		opacity: 1;
	}
	:global(html[data-palette='paper']) .label-dark {
		display: none;
	}
	:global(html[data-palette='paper']) .label-light {
		display: inline;
	}
	@media (prefers-reduced-motion: reduce) {
		.theme-icon * {
			transition: none;
		}
	}
</style>
