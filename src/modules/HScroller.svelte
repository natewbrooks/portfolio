<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import IconLeft from '~icons/mdi/chevron-left';
	import IconRight from '~icons/mdi/chevron-right';

	let { label, children }: { label: string; children: Snippet } = $props();

	let track: HTMLUListElement;
	let progress = $state(0);
	let thumb = $state(100);
	let atStart = $state(true);
	let atEnd = $state(false);

	function update() {
		if (!track) return;
		const max = track.scrollWidth - track.clientWidth;
		thumb = Math.min(100, (track.clientWidth / track.scrollWidth) * 100);
		progress = max > 0 ? track.scrollLeft / max : 0;
		atStart = track.scrollLeft < 4;
		atEnd = track.scrollLeft > max - 4;
	}

	function step(dir: 1 | -1) {
		track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: 'smooth' });
	}

	export function reset() {
		track?.scrollTo({ left: 0, behavior: 'smooth' });
	}

	// Mouse drag-to-scroll on desktop; touch keeps native momentum scrolling.
	let drag: { x: number; left: number; moved: boolean } | null = null;
	function down(e: PointerEvent) {
		if (e.pointerType !== 'mouse' || e.button !== 0) return;
		drag = { x: e.clientX, left: track.scrollLeft, moved: false };
	}
	function move(e: PointerEvent) {
		if (!drag) return;
		const dx = e.clientX - drag.x;
		if (Math.abs(dx) > 4 && !drag.moved) {
			drag.moved = true;
			track.style.scrollSnapType = 'none';
			track.setPointerCapture(e.pointerId);
		}
		if (drag.moved) track.scrollLeft = drag.left - dx;
	}
	function up() {
		if (drag?.moved) {
			const suppress = (ev: Event) => {
				ev.preventDefault();
				ev.stopPropagation();
			};
			track.addEventListener('click', suppress, { capture: true, once: true });
			setTimeout(() => track.removeEventListener('click', suppress, { capture: true }), 0);
			track.style.scrollSnapType = '';
		}
		drag = null;
	}

	onMount(() => {
		update();
		const ro = new ResizeObserver(update);
		ro.observe(track);
		const mo = new MutationObserver(() => requestAnimationFrame(update));
		mo.observe(track, { childList: true });
		return () => {
			ro.disconnect();
			mo.disconnect();
		};
	});
</script>

<div class="relative">
	<ul
		bind:this={track}
		aria-label={label}
		class="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 md:mx-0 md:scroll-px-0 md:px-0 md:cursor-grab"
		onscroll={update}
		onpointerdown={down}
		onpointermove={move}
		onpointerup={up}
		onpointercancel={up}
	>
		{@render children()}
		<li class="w-1 shrink-0" aria-hidden="true"></li>
	</ul>

	<!-- edge fades hint that there is more to scroll -->
	<div
		class="pointer-events-none absolute inset-y-0 -left-4 w-8 bg-gradient-to-r from-darkest transition-opacity md:left-0"
		class:opacity-0={atStart}
	></div>
	<div
		class="pointer-events-none absolute inset-y-0 -right-4 w-10 bg-gradient-to-l from-darkest transition-opacity md:right-0"
		class:opacity-0={atEnd}
	></div>

	<div class="mt-1 flex items-center gap-3">
		<div class="relative h-0.5 flex-1 overflow-hidden rounded-full bg-white/10">
			<div
				class="absolute inset-y-0 rounded-full bg-white/50"
				style:width="{thumb}%"
				style:left="{progress * (100 - thumb)}%"
			></div>
		</div>
		<div class="hidden gap-1 md:flex">
			<button type="button" class="rounded border border-white/10 p-0.5 text-white/60 disabled:opacity-25" onclick={() => step(-1)} disabled={atStart} aria-label="Scroll left"><IconLeft class="h-4 w-4" /></button>
			<button type="button" class="rounded border border-white/10 p-0.5 text-white/60 disabled:opacity-25" onclick={() => step(1)} disabled={atEnd} aria-label="Scroll right"><IconRight class="h-4 w-4" /></button>
		</div>
	</div>
</div>
