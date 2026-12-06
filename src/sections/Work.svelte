<script lang="ts">
	import SectionHeader from '../modules/SectionHeader.svelte';
	import HScroller from '../modules/HScroller.svelte';
	import ClampText from '../modules/ClampText.svelte';
	import { companies, fmt, span, type Company } from '$lib/workTimeline';

	const CARD = 'w-[78%] sm:w-[46%] md:w-[250px]';
	// One "read more" opens every role: someone who wants one wants the rest.
	let expanded = $state(false);
</script>

<!-- Shared timeline foot: the axis segment, a stop, and dates hanging below it -->
{#snippet axis(c: Company, start: string, end: string, current: boolean, last = true)}
	<div class="relative mt-auto h-3" aria-hidden="true">
		<span class="absolute top-[5px] left-0 h-0.5 {c.color.bg} opacity-60 {last ? '-right-3' : '-right-3'}"></span>
		<span class="absolute top-0 left-0 h-3 w-3 rounded-full border-2 {c.color.border} {c.color.text} {current ? 'bg-darkest shadow-[0_0_8px_currentColor]' : `crt-glow ${c.color.bg}`}"></span>
	</div>
	<div class="mt-2 flex flex-col text-xs tabular-nums">
		<span class={c.color.text}>{fmt(start)} – {fmt(end)}</span>
		<span class="text-white/60">{span(start, end)}</span>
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

	<HScroller label="Work timeline" accent="text-green" count={companies.reduce((n, c) => n + c.roles.length, 0)}>
			<!-- A: one same-size card per role; each names its company -->
			{#each companies.flatMap((c) => c.roles.map((r) => ({ c, r }))) as { c, r }, i}
				<li class="flex {CARD} shrink-0 snap-start flex-col">
					<div class="flex flex-1 flex-col gap-1 pr-4 pb-4">
						{@render companyName(c)}
						<span class="key-title text-balance text-white" style:--key={c.color.css}>{r.title}</span>
						<ClampText id="role-{i}" text={r.description} bind:open={expanded} class="text-white [html[data-palette=paper]_&]:text-white/80" />
					</div>
					{@render axis(c, r.start, r.end, r.current)}
				</li>
			{/each}
	</HScroller>
</section>
