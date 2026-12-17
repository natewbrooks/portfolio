<script lang="ts">
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';
	import { pushState } from '$app/navigation';
	import { imgLoaded } from '$lib/imgLoaded';
	import { playInView } from '$lib/playInView';
	import type { Project } from '$lib/types/project';
	import AppFrame from './AppFrame.svelte';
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
	/** An app is open over the preview, or about to be. */
	let visiting = $state(false);
	// Direction of the last step, so slides enter from the side you moved toward.
	let dir = $state(1);
	const go = (d: number) => {
		if (visiting) return;
		dir = d;
		index = (index + d + items.length) % items.length;
	};
	const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const slide = (node: Element, { from }: { from: number }) =>
		fly(node, { x: reduce ? 0 : from * 80, duration: reduce ? 0 : 380, easing: quintOut, opacity: 0 });
	// Open pushes a history entry so Android's back swipe closes the preview in place.
	const close = () => history.back();

	// These do not allow being shown inside another site
	const NEW_TAB = /github\.com|positiveprofessionals\.net/;
	const visit = (e: MouseEvent, p: Project) => {
		if (NEW_TAB.test(p.link!) || e.ctrlKey || e.metaKey || e.shiftKey) return;
		e.preventDefault();
		visiting = true;
	};

	let touchX = 0;
	onMount(() => {
		const key = (e: KeyboardEvent) => {
			if (visiting) return;
			if (e.key === 'Escape') close();
			if (e.key === 'ArrowLeft') go(-1);
			if (e.key === 'ArrowRight') go(1);
		};
		const pop = () => (index = -1);
		pushState('', {});
		window.addEventListener('popstate', pop);
		window.addEventListener('keydown', key);
		// Nothing can cover the room kept for the scrollbar, so the page keeps it as padding
		const root = document.documentElement;
		document.body.style.paddingRight = `${innerWidth - root.clientWidth}px`;
		root.style.scrollbarGutter = 'auto';
		document.body.style.overflow = 'hidden';
		return () => {
			window.removeEventListener('popstate', pop);
			window.removeEventListener('keydown', key);
			document.body.style.overflow = '';
			document.body.style.paddingRight = '';
			root.style.scrollbarGutter = '';
		};
	});
</script>

{#snippet info(p: Project)}
	<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
		<span class="font-bold {yearColor(p.year)}">{p.year}</span>
		<span class="font-bold text-white">{p.name}</span>
		<span class="flex gap-1.5 text-white/65">
			{#each p.technologies as t}
				<TechIcon tech={t} class="h-4 w-4" />
			{/each}
		</span>
	</div>
	<p class="text-white/65">{p.description}</p>
	{#if p.link}
		<a href={p.link} onclick={(e) => visit(e, p)} target="_blank" rel="noopener noreferrer" class="flex w-fit items-center gap-1 text-sm {yearColor(p.year)} hover:underline"
			>{visiting ? 'opening...' : p.link.startsWith('https://github.com') ? 'github' : 'visit'} <IconOpen class="h-3.5 w-3.5" /></a
		>
	{/if}
{/snippet}

<div
	class="lightbox fixed inset-0 z-[100] flex items-center justify-center bg-[rgb(0_0_0/0.85)] md:p-8 md:backdrop-blur-sm"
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
	<div class="panel relative flex h-full w-full max-w-4xl flex-col overflow-hidden bg-dark md:h-auto md:max-h-full md:rounded-md">
		<!-- Phones: the panel fills the screen, so the whole description shows
		     without scrolling. Old and new slides share one grid cell, so they cross over without
		     the panel jumping. The image frame is a fixed 16:10 box it fills. -->
		<div class="grid min-h-0 flex-1 overflow-hidden [&>*]:[grid-area:1/1] md:flex-none">
			<!-- Desktop: every project stacked invisibly in the same cell, so the panel
			     is always as tall as the longest description and never resizes. -->
			{#each items as p}
				<div class="invisible hidden flex-col md:flex" aria-hidden="true">
					<div class="aspect-[16/10] max-h-[60vh] w-full shrink-0"></div>
					<div class="flex min-h-36 flex-col gap-2 p-4">{@render info(p)}</div>
				</div>
			{/each}
			{#key index}
				<div class="flex min-h-0 flex-col pt-[env(safe-area-inset-top)] md:pt-0" in:slide={{ from: dir }} out:slide={{ from: -dir }}>
					<div class="img-skeleton relative aspect-[16/10] max-h-[60vh] w-full shrink-0 overflow-hidden bg-dark">
						<img src={large(project)} alt="" aria-hidden="true" draggable="false" class="fill-backdrop" />
						<img
							src={large(project)}
							alt={project.name}
							class="fade-img relative h-full w-full object-contain"
							draggable="false"
							use:imgLoaded
						/>
						{#if project.clip}
							<video
								data-src="/clips/lg/{project.clip}.mp4"
								use:playInView
								muted
								loop
								playsinline
								preload="none"
								aria-hidden="true"
								tabindex="-1"
								class="fade-img absolute inset-0 h-full w-full object-contain"
							></video>
						{/if}
					</div>
					<div class="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-4 md:min-h-36 md:flex-none">
						{@render info(project)}
					</div>
				</div>
			{/key}
		</div>
		<div class="absolute top-[calc(env(safe-area-inset-top)+0.5rem)] right-2 flex gap-1 md:top-2">
			<span class="rounded bg-darkest/80 px-2 py-1 text-xs text-white/80 tabular-nums shadow">{index + 1}/{items.length}</span>
			<button type="button" class="rounded bg-darkest/80 p-1 text-white shadow" onclick={close} aria-label="Close"><IconClose class="h-4 w-4" /></button>
		</div>
		<button type="button" class="absolute top-[min(30vh,calc(min(100vw,56rem)*0.3125))] left-2 -translate-y-1/2 rounded-full bg-darkest/80 p-1.5 text-white shadow" onclick={() => go(-1)} aria-label="Previous project"><IconLeft class="h-5 w-5" /></button>
		<button type="button" class="absolute top-[min(30vh,calc(min(100vw,56rem)*0.3125))] right-2 -translate-y-1/2 rounded-full bg-darkest/80 p-1.5 text-white shadow" onclick={() => go(1)} aria-label="Next project"><IconRight class="h-5 w-5" /></button>
	</div>
</div>

{#if visiting}
	<AppFrame {project} onexit={() => (visiting = false)} />
{/if}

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
