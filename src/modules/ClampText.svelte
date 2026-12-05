<script lang="ts">
	import { tick } from 'svelte';
	import IconChevron from '~icons/mdi/chevron-down';

	// A paragraph clamped to a few lines, with the bio's look: the last lines fade
	// and soften out, and "read more" opens it like an accordion. The toggle's
	// row is always there (invisible when the text fits), so finding out whether
	// it fits never moves the layout.
	// `open` can be bound, so several of these can open and close together.
	let {
		text,
		id,
		lines = 4.5,
		open = $bindable(false),
		class: className = ''
	}: { text: string; id: string; lines?: number; open?: boolean; class?: string } = $props();

	// First guess from the text's length, so the server renders the fade and
	// "read more" in the first paint (no snap); scripts measure and correct it.
	// About 30 monospace characters fit a line in the narrowest place this is used.
	let overflows = $state(text.length > lines * 30);
	let box: HTMLDivElement;
	let height = $state<string | undefined>(undefined);

	const collapsedPx = () => parseFloat(getComputedStyle(box).lineHeight) * lines;

	$effect(() => {
		const ro = new ResizeObserver(() => {
			if (!open) overflows = box.scrollHeight > collapsedPx() + 1;
		});
		ro.observe(box);
		return () => ro.disconnect();
	});

	// Animate from the current height to the new one whenever `open` changes,
	// whichever card's button changed it.
	let first = true;
	$effect(() => {
		const isOpen = open;
		if (first) return void (first = false);
		const from = box.getBoundingClientRect().height;
		height = `${from}px`;
		tick().then(() => {
			const target = isOpen ? box.scrollHeight : collapsedPx();
			requestAnimationFrame(() => (height = `${target}px`));
		});
	});

	function settled(e: TransitionEvent) {
		if (e.propertyName === 'max-height' && open) height = 'none';
	}
</script>

<div
	bind:this={box}
	{id}
	class="clamp {className}"
	class:overflows
	class:open
	style:--lines={lines}
	style:max-height={height}
	ontransitionend={settled}
>
	<p class="sharp">{text}</p>
	{#if overflows}
		<!-- A blurred copy masked to the last lines: a progressive blur that every
		     engine renders the same way. -->
		<p class="soft" aria-hidden="true" inert>{text}</p>
	{/if}
</div>
<button
	type="button"
	class="flex w-fit items-center gap-1 text-xs text-white/65 hover:text-white"
	class:invisible={!overflows && !open}
	tabindex={overflows || open ? 0 : -1}
	aria-expanded={open}
	aria-controls={id}
	onclick={() => (open = !open)}
>
	<IconChevron class="h-4 w-4 transition-transform duration-500 {open ? 'rotate-180' : ''}" />
	{open ? 'show less' : 'read more'}
</button>

<style>
	.clamp {
		position: relative;
		overflow: hidden;
		max-height: calc(var(--lines) * 1.5em);
		transition:
			max-height 0.6s var(--ease-out-quint),
			-webkit-mask-size 0.6s var(--ease-out-quint),
			mask-size 0.6s var(--ease-out-quint);
	}
	.clamp.overflows {
		-webkit-mask-image: linear-gradient(to bottom, #000 62%, transparent 100%);
		mask-image: linear-gradient(to bottom, #000 62%, transparent 100%);
		-webkit-mask-repeat: no-repeat;
		mask-repeat: no-repeat;
		-webkit-mask-size: 100% 100%;
		mask-size: 100% 100%;
	}
	/* Stretching the mask pushes the fade below the text, so it lifts smoothly. */
	.clamp.overflows.open {
		-webkit-mask-size: 100% 500%;
		mask-size: 100% 500%;
	}
	.clamp.overflows:not(.open) .sharp {
		-webkit-mask-image: linear-gradient(to bottom, #000 66%, transparent 94%);
		mask-image: linear-gradient(to bottom, #000 66%, transparent 94%);
	}
	.soft {
		position: absolute;
		inset: 0;
		pointer-events: none;
		user-select: none;
		filter: blur(0.6px);
		-webkit-mask-image: linear-gradient(to bottom, transparent 66%, #000 94%);
		mask-image: linear-gradient(to bottom, transparent 66%, #000 94%);
		transition: opacity 0.5s ease;
	}
	.clamp.open .soft {
		opacity: 0;
	}
	@media (prefers-reduced-motion: reduce) {
		.clamp,
		.soft {
			transition: none;
		}
	}
</style>
