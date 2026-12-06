<script lang="ts">
	import { applyPalette, palettes } from '$lib/themes';
	import { ui } from '$lib/ui.svelte';

	// Dark / light switch: the moon shrinks out as the sun grows in, both from the center. Transforms
	// and opacity only, so every engine animates it the same way.
	let { variant = 'inline' }: { variant?: 'inline' | 'dock' | 'icon' } = $props();

	const dark = $derived(ui.palette !== 'paper');

	// The new palette closes in from the edges while a live copy of the page in
	// the old palette shrinks into a centered circle (.theme-veil in app.css).
	// The copy tracks scrolling, so nothing on screen is a frozen picture.
	// People who ask for less motion get an instant swap.
	function toggle() {
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!reduce) veil();
		ui.palette = applyPalette(dark ? 'paper' : 'midnight');
	}

	const FROZEN = ['color', 'background-color', 'background-image', 'border-color', 'text-shadow', 'box-shadow', 'filter'];

	/** Lays a copy of `main` in the current palette over the page until its circle closes. */
	function veil() {
		const main = document.querySelector('main');
		if (!main) return;
		const old = palettes.find((p) => p.id === ui.palette) ?? palettes[0];
		const layer = document.createElement('div');
		layer.className = 'theme-veil';
		layer.inert = true;
		for (const [k, v] of Object.entries(old.colors)) layer.style.setProperty(`--color-${k}`, v);
		const copy = main.cloneNode(true) as HTMLElement;
		// Theme rules key off html[data-palette], which flips before the circle
		// closes: freeze the old look (glow, bloom, filters, tints) on the copy.
		const live = [main, ...main.querySelectorAll('*')];
		const frozen = [copy, ...copy.querySelectorAll<HTMLElement | SVGElement>('*')];
		live.forEach((el, i) => {
			const cs = getComputedStyle(el);
			for (const p of FROZEN) frozen[i].style.setProperty(p, cs.getPropertyValue(p));
		});
		// Fixed inside the copy would sit at the page top, not the screen top.
		copy.querySelectorAll('.pinned-bar, .dock').forEach((el) => el.remove());
		const { left, width } = main.getBoundingClientRect();
		Object.assign(copy.style, { position: 'absolute', top: '0', left: `${left}px`, width: `${width}px`, margin: '0' });
		layer.append(copy);
		document.body.append(layer);
		// Clones start unscrolled: match the rails' horizontal positions.
		const rails = copy.querySelectorAll('ul');
		main.querySelectorAll('ul').forEach((ul, i) => (rails[i].scrollLeft = ul.scrollLeft));
		// Cloned animations restart from zero. Share the live marquee's start time
		// rather than its current time: a new animation waits a frame or more (the
		// copy's first render) before it runs, and a copied current time would lag by that.
		const loops = copy.querySelectorAll('.marquee-copy');
		main.querySelectorAll('.marquee-copy').forEach((el, i) => {
			const from = el.getAnimations()[0];
			const to = loops[i]?.getAnimations()[0];
			if (from && to) to.startTime = from.startTime;
		});
		const follow = () => (copy.style.translate = `0 ${main.getBoundingClientRect().top}px`);
		follow();
		addEventListener('scroll', follow, { passive: true });
		layer.addEventListener(
			'animationend',
			() => {
				removeEventListener('scroll', follow);
				layer.remove();
			},
			{ once: true }
		);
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
	class={variant === 'dock'
		? 'key latch mx-1 grid h-10 w-10 place-items-center rounded-full'
		: 'flex items-center gap-1.5 py-1 text-sm text-blue'}
>
	<svg viewBox="0 0 24 24" class="theme-icon {variant === 'dock' ? 'h-[22px] w-[22px]' : 'h-5 w-5'}" aria-hidden="true">
		<path class="moon" fill="currentColor" d="M22.2 13.1A9.2 9.2 0 1 1 10.9 1.8a8.6 8.6 0 0 0 11.3 11.3z" />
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
	<!-- Icon and label follow html[data-palette], which is set before first paint,
	     so they are right on the first frame without waiting for scripts. -->
	{#if variant === 'inline'}
		<span class="label-dark">dark</span><span class="label-light">light</span>
	{/if}
</button>

<style>
	.theme-icon {
		overflow: visible;
	}
	/* Moon and sun swap in place: a short fade and scale about the shared center.
	   The moon path is drawn 1.2 up and right of its box center so the crescent's
	   weight, which sits low-left, lines up with the sun. */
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
		transform: scale(0.5);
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
		transform: scale(0.5);
		opacity: 0;
	}
	:global(html[data-palette='paper']) .sun,
	:global(html[data-palette='paper']) .theme-icon-btn .moon {
		transform: none;
		opacity: 1;
	}
	:global(html[data-palette='paper']) .label-dark {
		display: none;
	}
	:global(html[data-palette='paper']) .label-light {
		display: inline;
	}
	/* The dock's key always shows the moon: pushed in means dark mode. */
	:global(html) .latch .moon {
		transform: none;
		opacity: 1;
	}
	:global(html) .latch .sun {
		opacity: 0;
	}
	@media (prefers-reduced-motion: reduce) {
		.moon,
		.sun {
			transition: none;
		}
	}
</style>
