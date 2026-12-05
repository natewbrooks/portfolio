<script lang="ts">
	import { projects, TechIcons } from '$lib/types/project';
	import { ui } from '$lib/ui.svelte';
	import { reveal } from '$lib/reveal';
	import SectionHeader from '../modules/SectionHeader.svelte';
	import HScroller from '../modules/HScroller.svelte';
	import Lightbox from '../modules/Lightbox.svelte';
	import IconOpen from '~icons/mdi/arrow-top-right';
	import IconExpand from '~icons/mdi/arrow-expand';
	import IconClose from '~icons/mdi/close';
	import IconTune from '~icons/mdi/tune-variant';
	import { TECH } from '$lib/types/project';

	const yearColor = (y: number) =>
		({ 2025: 'text-purple', 2024: 'text-pink', 2023: 'text-orange' })[y] ?? 'text-green';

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
		ui.techFilter = ui.techFilter === t ? '' : t;
		menuOpen = false;
	};

	$effect(() => {
		if (ui.v.stack === 'off') ui.techFilter = '';
	});
	let scroller: HScroller | undefined = $state();

	const visible = $derived(
		projects.filter(
			(p) =>
				(year === 'all' ||
					(year === 'earlier' ? p.year < 2024 : p.year === Number(year))) &&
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
	<article class="group flex h-full flex-col overflow-hidden rounded-md border border-white/10 bg-dark/40 transition-colors hover:border-white/25">
		<button
			type="button"
			class="relative block aspect-video w-full overflow-hidden bg-light"
			onclick={() => (open = i)}
			aria-label={`Preview ${p.name}`}
			data-umami-event="project-preview-open"
			data-umami-event-project={p.name}
		>
			<img
				src={'/' + p.imgThumb}
				alt=""
				loading="lazy"
				decoding="async"
				draggable="false"
				class="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
			/>
			<span class="absolute right-1.5 bottom-1.5 rounded bg-black/60 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100">
				<IconExpand class="h-3.5 w-3.5" />
			</span>
		</button>
		<div class="flex flex-1 flex-col gap-1.5 p-3">
			<div class="flex items-center justify-between gap-2">
				<span class="text-xs font-bold {yearColor(p.year)}">{p.year}</span>
				<span class="flex gap-1.5 text-white/40">
					{#each p.technologies as t}
						{@const Icon = TechIcons[t]}
						<Icon class="h-3.5 w-3.5 {ui.techFilter === t ? 'text-pink' : ''}" aria-label={t} />
					{/each}
				</span>
			</div>
			{#if p.link}
				<a
					href={p.link}
					target="_blank"
					rel="noopener noreferrer"
					class="flex items-start gap-1 leading-snug font-bold text-white hover:underline underline-offset-4"
					data-umami-event="project-link-click"
					data-umami-event-project={p.name}
					>{p.name}<IconOpen class="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/40" /></a
				>
			{:else}
				<span class="leading-snug font-bold text-white">{p.name}</span>
			{/if}
			<p class="line-clamp-3 text-xs leading-relaxed text-white/55">{p.description}</p>
		</div>
	</article>
{/snippet}

<section id="projects" class="scroll-mt-6">
	<SectionHeader index="03" title="projects" color="text-pink" count={projects.length}>
		<div class="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="group" aria-label="Filter by year">
			{#each YEARS as y}
				<button
					type="button"
					aria-pressed={year === y}
					onclick={() => (year = y)}
					class="shrink-0 rounded px-2 py-0.5 text-xs transition-colors {year === y ? 'bg-pink text-darkest' : 'text-white/50 hover:text-white'}"
					>{y}</button
				>
			{/each}
			{#if ui.techFilter && ui.v.stack !== 'menu'}
				<button type="button" onclick={() => (ui.techFilter = '')} class="flex shrink-0 items-center gap-1 rounded border border-pink px-2 py-0.5 text-xs text-pink" aria-label="Clear technology filter">
					{ui.techFilter.toLowerCase()} <IconClose class="h-3 w-3" />
				</button>
			{/if}
		</div>
		{#if ui.v.stack === 'menu'}
			<div class="relative shrink-0">
				<button
					type="button"
					onclick={() => (menuOpen = !menuOpen)}
					aria-expanded={menuOpen}
					aria-haspopup="true"
					class="flex items-center gap-1 rounded px-2 py-0.5 text-xs {ui.techFilter ? 'text-pink' : 'text-white/50 hover:text-white'}"
				>
					<IconTune class="h-3.5 w-3.5" />{ui.techFilter ? ui.techFilter.toLowerCase() : 'tech'}
				</button>
			{#if menuOpen}
					<div class="menu absolute top-full right-0 z-20 mt-1 grid w-56 grid-cols-2 gap-0.5 rounded-md border border-white/10 bg-dark p-1.5 shadow-xl">
						{#each techs as [t, n]}
							{@const Icon = TechIcons[t]}
							<button type="button" onclick={() => pickTech(t)} class="flex items-center gap-1.5 rounded px-1.5 py-1 text-left text-xs {ui.techFilter === t ? 'bg-pink/15 text-pink' : 'text-white/70 hover:bg-white/5'}">
								<Icon class="h-3.5 w-3.5 shrink-0" /><span class="truncate">{t.toLowerCase()}</span><span class="ml-auto text-white/30">{n}</span>
							</button>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</SectionHeader>

	{#if ui.v.stack === 'row'}
		<div class="no-scrollbar -mx-4 -mt-2 mb-3 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:px-0" role="group" aria-label="Filter by technology">
			{#each techs as [t, n]}
				{@const Icon = TechIcons[t]}
				<button
					type="button"
					aria-pressed={ui.techFilter === t}
					title="{t} · {n} projects"
					onclick={() => pickTech(t)}
					class="flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition-colors {ui.techFilter === t ? 'border-pink text-pink' : 'border-white/10 text-white/45 hover:text-white'}"
				>
					<Icon class="h-3.5 w-3.5" />{t.toLowerCase()}
				</button>
			{/each}
		</div>
	{/if}

	{#if visible.length === 0}
		<p class="py-6 text-center text-xs text-white/40">no projects match that filter</p>
	{:else}
		<HScroller label="Projects" bind:this={scroller}>
			{#each visible as p, i (p.name)}
				<li class="w-[80%] shrink-0 snap-start sm:w-[46%] md:w-[280px]" use:reveal={{ axis: 'x', delay: Math.min(i, 4) * 70 }}>
					{@render card(p, i)}
				</li>
			{/each}
		</HScroller>
	{/if}
</section>

{#if open >= 0}
	<Lightbox items={visible} bind:index={open} {yearColor} />
{/if}
