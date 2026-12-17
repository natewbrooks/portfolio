<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import IconLeft from '~icons/mdi/chevron-left';
	import IconRight from '~icons/mdi/chevron-right';

	let {
		label,
		accent = 'text-white',
		count = 0,
		children
	}: { label: string; accent?: string; count?: number; children: Snippet } = $props();

	let track: HTMLUListElement;
	let current = $state(1);
	// Known from the data, so the counter is in the server-rendered page; scripts
	// keep it in step with the cards after that.
	// svelte-ignore state_referenced_locally
	let total = $state(count);
	let atStart = $state(true);
	let atEnd = $state(false);

	function update() {
		if (!track) return;
		const max = track.scrollWidth - track.clientWidth;
		const items = [...track.children].filter(
			(el) => !el.hasAttribute('data-spacer') && !el.hasAttribute('data-extra')
		) as HTMLElement[];
		total = items.length;
		// The first card at least half in view is the one being read.
		const left = track.scrollLeft + track.offsetLeft;
		const idx = items.findIndex((el) => el.offsetLeft + el.offsetWidth / 2 >= left);
		current = track.scrollLeft > max - 4 ? total : Math.max(1, idx + 1);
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

<div>
	<div class="relative">
		<!-- On desktop the track reaches 12px left of the column (padding puts the
		     cards back), so glows on the first card are not clipped. -->
		<ul
			bind:this={track}
			aria-label={label}
			class="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 md:mr-0 md:-ml-3 md:cursor-grab md:scroll-pr-0 md:scroll-pl-3 md:pr-0 md:pl-3"
			onscroll={update}
			onpointerdown={down}
			onpointermove={move}
			onpointerup={up}
			onpointercancel={up}
		>
			{@render children()}
			<li class="w-1 shrink-0" aria-hidden="true" data-spacer></li>
		</ul>

		<!-- edge fades hint that there is more to scroll -->
		<div
			class="pointer-events-none absolute inset-y-0 -left-4 w-10 edge-fade-l transition-opacity md:-left-3 md:w-8"
			class:opacity-0={atStart}
		></div>
		<div
			class="pointer-events-none absolute inset-y-0 -right-4 w-14 edge-fade-r transition-opacity md:right-0 md:w-8"
			class:opacity-0={atEnd}
		></div>
	</div>

	<!-- Always in the layout, so the section never grows once the count is known. -->
	<div
		class="mt-1 flex items-center justify-end gap-1 text-xs text-white/60 tabular-nums transition-opacity duration-300"
		class:invisible={total <= 1}
		class:opacity-0={total <= 1}
	>
			<button
				type="button"
				class="grid h-8 w-8 place-items-center rounded-full transition-colors hover:text-white disabled:opacity-25"
				onclick={() => step(-1)}
				disabled={atStart}
				aria-label="Scroll left"><IconLeft class="h-4 w-4" /></button
			>
			<span aria-live="polite"
				><span class={accent}>{String(current).padStart(2, '0')}</span> / {String(total).padStart(
					2,
					'0'
				)}</span
			>
			<button
				type="button"
				class="grid h-8 w-8 place-items-center rounded-full transition-colors hover:text-white disabled:opacity-25"
				onclick={() => step(1)}
				disabled={atEnd}
				aria-label="Scroll right"><IconRight class="h-4 w-4" /></button
			>
	</div>
</div>
