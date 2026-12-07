<script lang="ts">
	import { tick } from 'svelte';
	import { ui } from '$lib/ui.svelte';
	import IconChevron from '~icons/mdi/chevron-down';

	// Collapsed: the first paragraph in full, then the start of the rest, which
	// fades (and, in blur mode, softens) out. Expanding animates height and lifts the fade.
	const collapsible = $derived(ui.v.bio !== 'full');
	let open = $state(false);
	let section: HTMLElement;
	let box: HTMLDivElement;
	// Lines of the rest shown while collapsed (also in the CSS below).
	const REST_LINES = 3;
	let height = $state<string | undefined>(undefined);

	async function toggle() {
		const from = box.getBoundingClientRect().height;
		open = !open;
		height = `${from}px`;
		await tick();
		const target = open ? box.scrollHeight : collapsedPx();
		requestAnimationFrame(() => (height = `${target}px`));
		if (!open && section.getBoundingClientRect().top < 0)
			section.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	function collapsedPx() {
		return parseFloat(getComputedStyle(box).lineHeight) * REST_LINES;
	}

	function settled(e: TransitionEvent) {
		if (e.propertyName === 'max-height' && open) height = 'none';
	}
</script>

{#snippet intro()}
	<p>
		I'm a software engineer with a background in full-stack development, cybersecurity, cloud infrastructure, and
		systems architecture. At <a href="#work" class="text-green link-dots">GoPanda</a>, I
		build features for a live auction marketplace with 25,000+ users and six-figure revenue, review
		pull requests, and perform QA. My work includes real-time bidding, payment integrations, administrative tools, and
		customer-facing features.
	</p>
{/snippet}

{#snippet rest()}
	<p>
		I earned my <a href="#school" class="text-blue link-dots">Computer Science degree</a> at
		<a href="#school" class="text-blue link-dots">Towson University</a> with a 3.8 GPA, and
		gained experience in network automation, cloud infrastructure, and enterprise cybersecurity at
		<a href="#work" class="text-green link-dots">Fortinet Federal</a> and
		<a href="#work" class="text-green link-dots">Kite Technology Group</a>.
	</p>
	<p class="mt-[1.5em]">
		I started programming at age 10, building Minecraft plugins. That curiosity grew into recreating
		games, developing websites, and exploring new technology through
		<a href="#projects" class="text-pink link-dots">personal projects</a>. I’m currently
		learning ways to leverage AI to automate repetitive work and take the tedium out of my
		day-to-day tasks. I'm drawn to meaningful problems and complex technical challenges, and want to
		make a lasting impact through the software I build and the people I work alongside.
	</p>
{/snippet}

<section id="about" bind:this={section}>
	<div id="bio-text">
		{@render intro()}
		<div
			bind:this={box}
			class="bio mt-[1.5em]"
			class:collapsible
			class:open
			class:soft-mode={ui.v.bio === 'blur'}
			style:max-height={collapsible ? height : undefined}
			ontransitionend={settled}
		>
			<div class="sharp">{@render rest()}</div>
			{#if collapsible && ui.v.bio === 'blur'}
				<!-- A blurred copy masked to the lower lines gives a progressive blur
				     with plain filter + mask, which every engine renders consistently. -->
				<div class="soft" aria-hidden="true" inert>{@render rest()}</div>
			{/if}
		</div>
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
		max-height: 4.5em; /* REST_LINES (3) lines at line-height 1.5 */
		overflow: hidden;
		-webkit-mask-image: linear-gradient(to bottom, #000 25%, transparent 100%);
		mask-image: linear-gradient(to bottom, #000 25%, transparent 100%);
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
		-webkit-mask-image: linear-gradient(to bottom, transparent 30%, #000 92%);
		mask-image: linear-gradient(to bottom, transparent 30%, #000 92%);
		transition: opacity 0.5s ease;
	}
	:global(.js) .bio.soft-mode:not(.open) .sharp {
		-webkit-mask-image: linear-gradient(to bottom, #000 30%, transparent 92%);
		mask-image: linear-gradient(to bottom, #000 30%, transparent 92%);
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
