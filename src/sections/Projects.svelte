<script lang="ts">
	import { imgLoaded } from '$lib/imgLoaded';
	import { projects } from '$lib/types/project';
	import TechIcon from '../modules/TechIcon.svelte';
	import TechSprite from '../modules/TechSprite.svelte';
	import { ui } from '$lib/ui.svelte';
	import SectionHeader from '../modules/SectionHeader.svelte';
	import HScroller from '../modules/HScroller.svelte';
	import IconOpen from '~icons/mdi/arrow-top-right';
	import IconExpand from '~icons/mdi/arrow-expand';
	import IconTune from '~icons/mdi/tune-variant';
	import { TECH } from '$lib/types/project';

	const yearColor = (y: number) =>
		({ 2025: 'text-purple', 2024: 'text-pink', 2023: 'text-orange' })[y] ?? 'text-green';

	// Preview-modal images (1280px builds): fetched as soon as someone points at,
	// touches or focuses the gallery, so the modal opens instantly without the
	// first page load paying for them.
	let warmed = false;
	// The modal's code is split out too, and fetched on the same signal.
	const loadLightbox = () => import('../modules/Lightbox.svelte');
	function warmPreviews() {
		if (warmed) return;
		warmed = true;
		void loadLightbox();
		for (const p of projects) new Image().src = large(p);
	}

	// Cards use the 480px build of each screenshot, the modal the 1280px one.
	const small = (src: string) => '/' + src.replace('optimized/', 'optimized/sm/');
	const large = (p: { imgThumb: string }) => '/' + p.imgThumb.replace('optimized/', 'optimized/lg/');

	const YEARS = ['all', '2026', '2025', '2024', 'earlier'] as const;
	let year = $state<(typeof YEARS)[number]>('all');
	let open = $state(-1);
	let menuOpen = $state(false);

	// Technologies by how many projects use them, for the optional tech filter.
	const techs = Object.entries(
		projects.reduce<Record<string, number>>((acc, p) => {
			for (const t of p.technologies) acc[t] = (acc[t] ?? 0) + 1;
			return acc;
		}, {})
	).sort((a, b) => b[1] - a[1]) as [TECH, number][];

	const pickTech = (t: string) => {
		ui.techFilter = t && ui.techFilter === t ? '' : t;
		menuOpen = false;
	};

	let scroller: HScroller | undefined = $state();

	const visible = $derived(
		projects.filter(
			(p) =>
				(year === 'all' || (year === 'earlier' ? p.year < 2024 : p.year === Number(year))) &&
				(!ui.techFilter || p.technologies.includes(ui.techFilter as never))
		)
	);

	$effect(() => {
		void year;
		void ui.techFilter;
		scroller?.reset();
	});
</script>

{#snippet card(p: (typeof projects)[number], i: number)}
	<!-- The whole card opens the preview (the image button is its keyboard
	     route); links inside it still go where they point. -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
	<article
		class="group flex h-full cursor-pointer flex-col overflow-hidden rounded-md border border-white/10 bg-dark/40 transition-colors hover:border-white/25"
		onclick={(e) => {
			if (!(e.target as HTMLElement).closest('a, button')) open = i;
		}}
	>
		<button
			type="button"
			class="img-skeleton relative block aspect-video w-full overflow-hidden bg-light"
			onclick={() => (open = i)}
			aria-label={`Preview ${p.name}`}
			data-umami-event="project-preview-open"
			data-umami-event-project={p.name}
		>
			<!-- Fit and fill: the whole screenshot, over a blurred copy that fills the frame. -->
			<img src={small(p.imgThumb)} alt="" aria-hidden="true" draggable="false" class="fill-backdrop" />
			<img
				src={small(p.imgThumb)}
				width="480"
				height="270"
				loading={i < 2 ? 'eager' : 'lazy'}
				fetchpriority={i < 2 ? 'high' : 'low'}
				alt=""
				decoding="async"
				draggable="false"
				use:imgLoaded
				class="fade-img relative h-full w-full object-contain group-hover:scale-[1.04]"
			/>
			<span
				class="absolute right-1.5 bottom-1.5 rounded bg-black/60 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
			>
				<IconExpand class="h-3.5 w-3.5" />
			</span>
		</button>
		<div class="flex flex-1 flex-col gap-1.5 p-3">
			<div class="flex items-center justify-between gap-2">
				<span class="text-xs font-bold {yearColor(p.year)}">{p.year}</span>
				<span class="flex gap-1.5 text-white/60">
					{#each p.technologies as t}
						<TechIcon tech={t} class="h-3.5 w-3.5 {ui.techFilter === t ? 'text-pink' : ''}" />
					{/each}
				</span>
			</div>
			{#if p.link}
				<a
					href={p.link}
					target="_blank"
					rel="noopener noreferrer"
					class="flex items-start gap-1 leading-snug font-bold text-white underline-offset-4 hover:underline"
					data-umami-event="project-link-click"
					data-umami-event-project={p.name}
					>{p.name}<IconOpen class="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/60" /></a
				>
			{:else}
				<span class="leading-snug font-bold text-white">{p.name}</span>
			{/if}
			<p class="line-clamp-3 text-xs leading-relaxed text-white/65">{p.description}</p>
		</div>
	</article>
{/snippet}

<section
	id="projects"
	class="scroll-mt-6"
	onpointerenter={warmPreviews}
	ontouchstart={warmPreviews}
	onfocusin={warmPreviews}
>
	<TechSprite />
	<SectionHeader title="projects" color="text-pink" count={projects.length}>
		<div
			class="no-scrollbar -ml-4 flex min-w-0 flex-1 gap-1 overflow-x-auto pl-4 sm:ml-0 sm:pl-0"
			role="group"
			aria-label="Filter by year"
		>
			{#each YEARS as y}
				<button
					type="button"
					aria-pressed={year === y}
					onclick={() => (year = y)}
					class="shrink-0 rounded px-2 py-0.5 text-xs transition-colors {year === y
						? 'bg-pink text-darkest'
						: 'text-white/65 hover:text-white'}">{y}</button
				>
			{/each}
		</div>
		<div class="relative shrink-0">
			<button
				type="button"
				onclick={() => (menuOpen = !menuOpen)}
				aria-expanded={menuOpen}
				aria-haspopup="true"
				class="flex items-center gap-1 rounded px-2 py-0.5 text-xs {ui.techFilter
					? 'text-pink'
					: 'text-white/65 hover:text-white'}"
			>
				<IconTune class="h-3.5 w-3.5 shrink-0" /><span class="max-w-28 truncate"
					>{ui.techFilter ? ui.techFilter.toLowerCase() : 'tech'}</span
				>
			</button>
			{#if menuOpen}
				<div
					class="menu absolute top-full right-0 z-20 mt-1 grid w-56 grid-cols-2 gap-0.5 rounded-md border border-white/10 bg-dark p-1.5 shadow-xl"
				>
					<button
						type="button"
						onclick={() => pickTech('')}
						class="col-span-2 rounded px-1.5 py-1 text-left text-xs {ui.techFilter
							? 'text-white/70 hover:bg-white/5'
							: 'bg-pink/15 text-pink'}">all tech</button
					>
					{#each techs as [t, n]}
						<button
							type="button"
							onclick={() => pickTech(t)}
							class="flex items-center gap-1.5 rounded px-1.5 py-1 text-left text-xs {ui.techFilter ===
							t
								? 'bg-pink/15 text-pink'
								: 'text-white/70 hover:bg-white/5'}"
						>
							<TechIcon tech={t} class="h-3.5 w-3.5 shrink-0" /><span class="truncate">{t.toLowerCase()}</span
							><span class="ml-auto text-white/60">{n}</span>
						</button>
					{/each}
				</div>
			{/if}
		</div>
	</SectionHeader>

	{#if visible.length === 0}
		<p class="py-6 text-center text-xs text-white/60">no projects match that filter</p>
	{:else}
		<HScroller label="Projects" accent="text-pink" count={visible.length} bind:this={scroller}>
			{#each visible as p, i (p.name)}
				<li
					class="w-[80%] shrink-0 snap-start sm:w-[46%] md:w-[280px]"
				>
					{@render card(p, i)}
				</li>
			{/each}
			{#if visible.length <= 2 && visible.length < projects.length}
				<!-- A short filtered list would leave the rail mostly empty: offer the rest. -->
				<li data-extra class="w-[80%] shrink-0 snap-start sm:w-[46%] md:w-[280px]">
					<button
						type="button"
						onclick={() => {
							year = 'all';
							ui.techFilter = '';
						}}
						class="flex h-full min-h-48 w-full flex-col items-center justify-center gap-1 rounded-md border border-dashed border-white/20 text-sm text-white/65 transition-colors hover:border-pink hover:text-pink"
					>
						<span class="font-bold text-pink">+{projects.length - visible.length} more</span>
						<span class="text-xs">clear filters</span>
					</button>
				</li>
			{/if}
		</HScroller>
	{/if}
</section>

{#if open >= 0}
	{#await loadLightbox() then { default: Lightbox }}
		<Lightbox items={visible} bind:index={open} {yearColor} />
	{/await}
{/if}
