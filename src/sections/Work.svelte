<script lang="ts">
	import SectionHeader from '../modules/SectionHeader.svelte';
	import HScroller from '../modules/HScroller.svelte';
	import { companies, fmt, span, type Company } from '$lib/workTimeline';

	import IconChevron from '~icons/mdi/chevron-down';
	import type { Action } from 'svelte/action';

	const CARD = 'w-[78%] sm:w-[46%] md:w-[250px]';

	// Descriptions are clamped to four lines; a card whose text is cut off gets a
	// "read more" toggle. The toggle's row is always there (invisible until
	// needed), so finding out which cards are clamped never moves the layout.
	let open = $state<Record<number, boolean>>({});
	let clamped = $state<Record<number, boolean>>({});
	const watchClamp: Action<HTMLElement, number> = (el, i) => {
		const check = () => {
			if (!open[i]) clamped[i] = el.scrollHeight > el.clientHeight + 1;
		};
		const ro = new ResizeObserver(check);
		ro.observe(el);
		return { destroy: () => ro.disconnect() };
	};
</script>

<!-- Shared timeline foot: the axis segment, a stop, and dates hanging below it -->
{#snippet axis(c: Company, start: string, end: string, current: boolean, last = true)}
	<div class="relative mt-auto h-3" aria-hidden="true">
		<span class="absolute top-[5px] left-0 h-0.5 {c.color.bg} opacity-60 {last ? '-right-3' : '-right-3'}"></span>
		<span class="absolute top-0 left-0 h-3 w-3 rounded-full border-2 {c.color.border} {current ? 'bg-darkest' : c.color.bg}"></span>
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

	<HScroller label="Work timeline" accent="text-green">
			<!-- A: one same-size card per role; each names its company -->
			{#each companies.flatMap((c) => c.roles.map((r) => ({ c, r }))) as { c, r }, i}
				<li class="flex {CARD} shrink-0 snap-start flex-col">
					<div class="flex flex-1 flex-col gap-1 pr-4 pb-4">
						{@render companyName(c)}
						<span class="text-white">{r.title}</span>
						<p id="role-{i}" class="text-white/65 {open[i] ? '' : 'line-clamp-4'}" use:watchClamp={i}>{r.description}</p>
						<button
							type="button"
							class="flex w-fit items-center gap-1 text-xs text-white/65 hover:text-white"
							class:invisible={!clamped[i] && !open[i]}
							aria-expanded={!!open[i]}
							aria-controls="role-{i}"
							tabindex={clamped[i] || open[i] ? 0 : -1}
							onclick={() => (open[i] = !open[i])}
						>
							<IconChevron class="h-4 w-4 transition-transform {open[i] ? 'rotate-180' : ''}" />
							{open[i] ? 'show less' : 'read more'}
						</button>
					</div>
					{@render axis(c, r.start, r.end, r.current)}
				</li>
			{/each}
	</HScroller>
</section>
