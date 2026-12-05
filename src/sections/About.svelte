<script lang="ts">
	import { onMount, onDestroy, tick } from 'svelte';
	import { ui } from '$lib/ui.svelte';
	import IconChevron from '~icons/mdi/chevron-down';

	const BIRTHDAY = new Date('2004-07-01T00:00:00');
	const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;

	function calcExactAge(): string {
		return ((Date.now() - BIRTHDAY.getTime()) / MS_PER_YEAR).toFixed(10);
	}

	let exactAge = $state(calcExactAge());
	let intervalId: ReturnType<typeof setInterval> | null = null;

	onMount(() => {
		intervalId = setInterval(() => {
			exactAge = calcExactAge();
		}, 30);
	});
	onDestroy(() => {
		if (intervalId) clearInterval(intervalId);
	});

	// Collapsed: a few solid lines, then the next lines stay visible but fade
	// (and, in blur mode, soften) out. Expanding animates height and lifts the fade.
	const collapsible = $derived(ui.v.bio !== 'full');
	let open = $state(false);
	let box: HTMLDivElement;
	let height = $state<string | undefined>(undefined);

	async function toggle() {
		const from = box.getBoundingClientRect().height;
		open = !open;
		height = `${from}px`;
		await tick();
		const target = open ? box.scrollHeight : collapsedPx();
		requestAnimationFrame(() => (height = `${target}px`));
		if (!open && box.getBoundingClientRect().top < 0)
			box.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	function collapsedPx() {
		return parseFloat(getComputedStyle(box).lineHeight) * 7.5;
	}

	function settled(e: TransitionEvent) {
		if (e.propertyName === 'max-height' && open) height = 'none';
	}
</script>

{#snippet bio()}
	<p>
		Hello! I'm <span class="text-orange tabular-nums">{exactAge}</span> years old, a software
		engineer with a background in full-stack development, cybersecurity, cloud infrastructure, and
		systems architecture. At <a href="#work" class="text-green underline decoration-dotted decoration-1 underline-offset-4 hover:decoration-solid">GoPanda</a>, I
		implement features for a production e-commerce and auction platform, review pull requests, and
		perform QA. My work includes real-time bidding, payment integrations, administrative tools, and
		customer-facing features.
		<br /><br />
		I earned my <a href="#school" class="text-blue underline decoration-dotted decoration-1 underline-offset-4 hover:decoration-solid">Computer Science degree</a> at
		<a href="#school" class="text-blue underline decoration-dotted decoration-1 underline-offset-4 hover:decoration-solid">Towson University</a> with a 3.8 GPA, and
		gained experience in network automation, cloud infrastructure, and enterprise cybersecurity at
		<a href="#work" class="text-green underline decoration-dotted decoration-1 underline-offset-4 hover:decoration-solid">Fortinet Federal</a> and
		<a href="#work" class="text-green underline decoration-dotted decoration-1 underline-offset-4 hover:decoration-solid">Kite Technology Group</a>.
		<br /><br />
		I started programming at age 10, building Minecraft plugins. That curiosity grew into recreating
		games, developing websites, and exploring new technology through
		<a href="#projects" class="text-pink underline decoration-dotted decoration-1 underline-offset-4 hover:decoration-solid">independent projects</a>. I’m currently
		learning ways to leverage AI to automate repetitive work and take the tedium out of my
		day-to-day tasks. I'm drawn to meaningful problems and complex technical challenges, and want to
		make a lasting impact through the software I build and the people I work alongside.
	</p>
{/snippet}

<section id="about">
	<div
		bind:this={box}
		id="bio-text"
		class="bio"
		class:collapsible
		class:open
		class:soft-mode={ui.v.bio === 'blur'}
		style:max-height={collapsible ? height : undefined}
		ontransitionend={settled}
	>
		<div class="sharp">{@render bio()}</div>
		{#if collapsible && ui.v.bio === 'blur'}
			<!-- A blurred copy masked to the lower lines gives a progressive blur
			     with plain filter + mask, which every engine renders consistently. -->
			<div class="soft" aria-hidden="true" inert>{@render bio()}</div>
		{/if}
	</div>

	{#if collapsible}
		<button
			type="button"
			class="mt-1 flex items-center gap-1 text-xs text-white/65 hover:text-white"
			aria-expanded={open}
			aria-controls="bio-text"
			data-umami-event="about-toggle"
			onclick={toggle}
		>
			<IconChevron class="h-4 w-4 transition-transform duration-500 {open ? 'rotate-180' : ''}" />
			{open ? 'show less' : 'read more'}
		</button>
	{/if}
</section>

<style>
	.bio {
		position: relative;
	}
	/* Without JavaScript the full bio shows; the collapsed state needs html.js. */
	:global(.js) .bio.collapsible {
		max-height: 11.25em; /* 7.5 lines at line-height 1.5 */
		overflow: hidden;
		-webkit-mask-image: linear-gradient(to bottom, #000 70%, transparent 100%);
		mask-image: linear-gradient(to bottom, #000 70%, transparent 100%);
		-webkit-mask-repeat: no-repeat;
		mask-repeat: no-repeat;
		-webkit-mask-size: 100% 100%;
		mask-size: 100% 100%;
		transition:
			max-height 0.7s var(--ease-out-quint),
			-webkit-mask-size 0.7s var(--ease-out-quint),
			mask-size 0.7s var(--ease-out-quint);
	}
	/* Stretching the mask pushes the fade far below the text, so it lifts smoothly. */
	:global(.js) .bio.collapsible.open {
		-webkit-mask-size: 100% 500%;
		mask-size: 100% 500%;
	}
	.soft {
		position: absolute;
		inset: 0;
		pointer-events: none;
		user-select: none;
		filter: blur(0.6px);
		-webkit-mask-image: linear-gradient(to bottom, transparent 74%, #000 96%);
		mask-image: linear-gradient(to bottom, transparent 74%, #000 96%);
		transition: opacity 0.5s ease;
	}
	:global(.js) .bio.soft-mode:not(.open) .sharp {
		-webkit-mask-image: linear-gradient(to bottom, #000 74%, transparent 96%);
		mask-image: linear-gradient(to bottom, #000 74%, transparent 96%);
	}
	.bio.open .soft {
		opacity: 0;
	}
	@media (prefers-reduced-motion: reduce) {
		:global(.js) .bio.collapsible,
		.soft {
			transition: none;
		}
	}
</style>
