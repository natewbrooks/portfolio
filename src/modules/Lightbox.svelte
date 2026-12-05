<script lang="ts">
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';
	import { imgLoaded } from '$lib/imgLoaded';
	import type { Project } from '$lib/types/project';
	import TechIcon from './TechIcon.svelte';
	import IconClose from '~icons/mdi/close';
	import IconLeft from '~icons/mdi/chevron-left';
	import IconRight from '~icons/mdi/chevron-right';
	import IconOpen from '~icons/mdi/open-in-new';

	let {
		items,
		index = $bindable(),
		yearColor
	}: { items: Project[]; index: number; yearColor: (y: number) => string } = $props();

	const project = $derived(items[index]);
	// The 1280px build of each screenshot (see optimize-images).
	const large = (p: Project) => '/' + p.imgThumb.replace('optimized/', 'optimized/lg/');
	// Keep the neighbours loaded so sliding never waits on the network.
	$effect(() => {
		for (const d of [1, -1]) new Image().src = large(items[(index + d + items.length) % items.length]);
	});
	// Direction of the last step, so slides enter from the side you moved toward.
	let dir = $state(1);
	const go = (d: number) => {
		dir = d;
		index = (index + d + items.length) % items.length;
	};
	const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const slide = (node: Element, { from }: { from: number }) =>
		fly(node, { x: reduce ? 0 : from * 80, duration: reduce ? 0 : 380, easing: quintOut, opacity: 0 });
	const close = () => (index = -1);

	let touchX = 0;
	onMount(() => {
		const key = (e: KeyboardEvent) => {
			if (e.key === 'Escape') close();
			if (e.key === 'ArrowLeft') go(-1);
			if (e.key === 'ArrowRight') go(1);
		};
		window.addEventListener('keydown', key);
		document.body.style.overflow = 'hidden';
		return () => {
			window.removeEventListener('keydown', key);
			document.body.style.overflow = '';
		};
	});
</script>

<div
	class="lightbox fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm md:p-8"
	role="dialog"
	aria-modal="true"
	aria-label={project.name}
	tabindex="-1"
	onclick={(e) => e.target === e.currentTarget && close()}
	onkeydown={() => {}}
	ontouchstart={(e) => (touchX = e.touches[0].clientX)}
	ontouchend={(e) => {
		const dx = e.changedTouches[0].clientX - touchX;
		if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
	}}
>
	<div class="panel relative flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-md border border-white/10 bg-darkest">
		<!-- Old and new slides share one grid cell, so they cross over without
		     the panel jumping. The image frame is a fixed 16:10 box it fills. -->
		<div class="grid min-h-0 overflow-hidden [&>*]:[grid-area:1/1]">
			{#key index}
				<div class="flex min-h-0 flex-col" in:slide={{ from: dir }} out:slide={{ from: -dir }}>
					<div class="img-skeleton relative aspect-[16/10] max-h-[60vh] w-full shrink-0 overflow-hidden bg-dark">
						<img src={'/' + large(project)} alt="" aria-hidden="true" draggable="false" class="fill-backdrop" />
						<img
							src={'/' + large(project)}
							alt={project.name}
							class="fade-img relative h-full w-full object-contain"
							draggable="false"
							use:imgLoaded
						/>
					</div>
					<div class="flex h-44 flex-col gap-2 overflow-y-auto p-4 md:h-36">
						<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
							<span class="font-bold {yearColor(project.year)}">{project.year}</span>
							<span class="font-bold text-white">{project.name}</span>
							<span class="flex gap-1.5 text-white/65">
								{#each project.technologies as t}
									<TechIcon tech={t} class="h-4 w-4" />
								{/each}
							</span>
						</div>
						<p class="text-white/65">{project.description}</p>
						{#if project.link}
							<a href={project.link} target="_blank" rel="noopener noreferrer" class="flex w-fit items-center gap-1 text-sm {yearColor(project.year)} hover:underline"
								>visit <IconOpen class="h-3.5 w-3.5" /></a
							>
						{/if}
					</div>
				</div>
			{/key}
		</div>
		<div class="absolute top-2 right-2 flex gap-1">
			<span class="rounded bg-black/60 px-2 py-1 text-xs text-white/70 tabular-nums">{index + 1}/{items.length}</span>
			<button type="button" class="rounded bg-black/60 p-1 text-white" onclick={close} aria-label="Close"><IconClose class="h-4 w-4" /></button>
		</div>
		<button type="button" class="absolute top-[min(30vh,calc(min(100vw,56rem)*0.3125))] left-2 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-white" onclick={() => go(-1)} aria-label="Previous project"><IconLeft class="h-5 w-5" /></button>
		<button type="button" class="absolute top-[min(30vh,calc(min(100vw,56rem)*0.3125))] right-2 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-white" onclick={() => go(1)} aria-label="Next project"><IconRight class="h-5 w-5" /></button>
	</div>
</div>

<style>
	.lightbox {
		animation: fade 0.2s ease-out;
	}
	.panel {
		animation: rise 0.35s var(--ease-out-quint);
	}
	@keyframes fade {
		from {
			opacity: 0;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(16px) scale(0.98);
		}
	}
</style>
