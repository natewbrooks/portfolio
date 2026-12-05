<script lang="ts">
	import SectionHeader from '../modules/SectionHeader.svelte';
	import HScroller from '../modules/HScroller.svelte';
	import { reveal } from '$lib/reveal';
	import { ui } from '$lib/ui.svelte';
	import { companies, fmt, span, type Company } from '$lib/workTimeline';

	// Selected role per company for the tabs layout.
	let picked = $state<Record<string, number>>({});
	const CARD = 'w-[78%] sm:w-[46%] md:w-[250px]';
</script>

<!-- Shared timeline foot: the axis segment, a stop, and dates hanging below it -->
{#snippet axis(c: Company, start: string, end: string, current: boolean, last = true)}
	<div class="relative mt-auto h-3" aria-hidden="true">
		<span class="absolute top-[5px] left-0 h-0.5 {c.color.bg} opacity-60 {last ? '-right-3' : '-right-3'}"></span>
		<span class="absolute top-0 left-0 h-3 w-3 rounded-full border-2 {c.color.border} {current ? 'bg-darkest' : c.color.bg}"></span>
	</div>
	<div class="mt-2 flex flex-col text-xs tabular-nums">
		<span class={c.color.text}>{fmt(start)} – {fmt(end)}</span>
		<span class="text-white/35">{span(start, end)}</span>
	</div>
{/snippet}

{#snippet companyName(c: Company)}
	{#if c.url}
		<a href={c.url} target="_blank" rel="noopener noreferrer" class="w-fit font-bold {c.color.text} hover:underline underline-offset-4">{c.company}</a>
	{:else}
		<span class="font-bold {c.color.text}">{c.company}</span>
	{/if}
{/snippet}

<section id="work">
	<SectionHeader title="work" color="text-green" count={companies.length} />

	<HScroller label="Work timeline" accent="text-green">
		{#if ui.v.work === 'split'}
			<!-- A: one same-size card per role; each names its company -->
			{#each companies.flatMap((c) => c.roles.map((r) => ({ c, r }))) as { c, r }, i}
				<li class="flex {CARD} shrink-0 snap-start flex-col" use:reveal={{ axis: 'x', delay: i * 70 }}>
					<div class="flex flex-1 flex-col gap-1 pr-4 pb-4">
						{@render companyName(c)}
						<span class="text-white">{r.title}</span>
						<p class="line-clamp-4 text-white/55" title={r.description}>{r.description}</p>
					</div>
					{@render axis(c, r.start, r.end, r.current)}
				</li>
			{/each}
		{:else}
			{#each companies as c, i}
				{@const grouped = c.roles.length > 1}
				{@const sel = picked[c.company] ?? 0}
				<li
					class="flex shrink-0 snap-start flex-col {grouped && ui.v.work === 'stacked' ? 'w-[86%] sm:w-[60%] md:w-[340px]' : CARD}"
					use:reveal={{ axis: 'x', delay: i * 70 }}
				>
					<div class="flex flex-1 flex-col gap-1 pr-4 pb-4">
						{@render companyName(c)}
						{#if !grouped}
							<span class="text-white">{c.roles[0].title}</span>
							<p class="line-clamp-4 text-white/55" title={c.roles[0].description}>{c.roles[0].description}</p>
						{:else if ui.v.work === 'tabs'}
							<!-- B: tabs switch between positions inside one same-size card -->
							<div class="flex gap-1" role="tablist" aria-label="{c.company} roles">
								{#each c.roles as r, ri}
									<button
										type="button"
										role="tab"
										aria-selected={sel === ri}
										onclick={() => (picked[c.company] = ri)}
										class="rounded px-1.5 py-0.5 text-xs transition-colors {sel === ri ? `${c.color.bg} text-darkest` : 'text-white/45 hover:text-white'}"
										>{fmt(r.start)}</button
									>
								{/each}
							</div>
							<span class="text-white">{c.roles[sel].title}</span>
							<span class="text-xs text-white/45 tabular-nums">{fmt(c.roles[sel].start)} – {fmt(c.roles[sel].end)}</span>
							<p class="line-clamp-3 text-white/55" title={c.roles[sel].description}>{c.roles[sel].description}</p>
						{:else if ui.v.work === 'compact'}
							<!-- C: titles and dates only, with one shared description -->
							<ol class="flex flex-col gap-0.5">
								{#each c.roles as r}
									<li class="flex flex-col">
										<span class="text-white">{r.title}</span>
										<span class="text-xs text-white/45 tabular-nums">{fmt(r.start)} – {fmt(r.end)}</span>
									</li>
								{/each}
							</ol>
							<p class="line-clamp-2 text-white/55" title={c.roles[0].description}>{c.roles[0].description}</p>
						{:else}
							<!-- D: every role stacked with an inner rail -->
							<ol class="mt-1 ml-1 flex flex-col gap-3 border-l border-white/15 pl-3">
								{#each c.roles as r}
									<li class="relative">
										<span class="absolute top-[7px] -left-[16.5px] h-2 w-2 rounded-full {r.current ? `border ${c.color.border} bg-darkest` : c.color.bg}" aria-hidden="true"></span>
										<div class="text-white">{r.title}</div>
										<div class="text-xs text-white/45 tabular-nums">{fmt(r.start)} – {fmt(r.end)}</div>
										<p class="mt-1 line-clamp-3 text-white/55" title={r.description}>{r.description}</p>
									</li>
								{/each}
							</ol>
						{/if}
					</div>
					{@render axis(c, c.start, c.end, c.current)}
				</li>
			{/each}
		{/if}
	</HScroller>
</section>
