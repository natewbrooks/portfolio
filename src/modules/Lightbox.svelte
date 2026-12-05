<script lang="ts">
	import { onMount } from 'svelte';
	import { TechIcons, type Project } from '$lib/types/project';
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
	const go = (d: number) => (index = (index + d + items.length) % items.length);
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
		{#key index}
			<img
				src={'/' + (project.imgFull || project.imgThumb)}
				alt={project.name}
				class="max-h-[60vh] w-full bg-dark object-contain"
				draggable="false"
			/>
			<div class="flex flex-col gap-2 overflow-y-auto p-4">
				<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
					<span class="font-bold {yearColor(project.year)}">{project.year}</span>
					<span class="font-bold text-white">{project.name}</span>
					<span class="flex gap-1.5 text-white/50">
						{#each project.technologies as t}
							{@const Icon = TechIcons[t]}
							<Icon class="h-4 w-4" aria-label={t} />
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
		{/key}
		<div class="absolute top-2 right-2 flex gap-1">
			<span class="rounded bg-black/60 px-2 py-1 text-xs text-white/70 tabular-nums">{index + 1}/{items.length}</span>
			<button type="button" class="rounded bg-black/60 p-1 text-white" onclick={close} aria-label="Close"><IconClose class="h-4 w-4" /></button>
		</div>
		<button type="button" class="absolute top-[30vh] left-2 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-white" onclick={() => go(-1)} aria-label="Previous project"><IconLeft class="h-5 w-5" /></button>
		<button type="button" class="absolute top-[30vh] right-2 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-white" onclick={() => go(1)} aria-label="Next project"><IconRight class="h-5 w-5" /></button>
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
