<script lang="ts">
	import SectionHeader from '../modules/SectionHeader.svelte';
	import HScroller from '../modules/HScroller.svelte';
	import { reveal } from '$lib/reveal';
	import { companies, fmt, span } from '$lib/workTimeline';
</script>

<section id="work">
	<SectionHeader title="work" color="text-green" count={companies.length} />

	<HScroller label="Work timeline" accent="text-green">
		{#each companies as c, i}
			{@const grouped = c.roles.length > 1}
			<li
				class="flex shrink-0 snap-start flex-col {grouped
					? 'w-[86%] sm:w-[60%] md:w-[340px]'
					: 'w-[78%] sm:w-[46%] md:w-[250px]'}"
				use:reveal={{ axis: 'x', delay: i * 70 }}
			>
				<div class="flex flex-1 flex-col gap-1 pr-4 pb-4">
					{#if c.url}
						<a
							href={c.url}
							target="_blank"
							rel="noopener noreferrer"
							class="w-fit font-bold {c.color.text} underline-offset-4 hover:underline"
							>{c.company}</a
						>
					{:else}
						<span class="font-bold {c.color.text}">{c.company}</span>
					{/if}

					{#if grouped}
						<!-- Positions at one company share a heading and a small inner rail -->
						<ol class="mt-1 ml-1 flex flex-col gap-3 border-l border-white/15 pl-3">
							{#each c.roles as r}
								<li class="relative">
									<span
										class="absolute top-[7px] -left-[16.5px] h-2 w-2 rounded-full {r.current
											? `border ${c.color.border} bg-darkest`
											: c.color.bg}"
										aria-hidden="true"
									></span>
									<div class="text-white">{r.title}</div>
									<div class="text-xs text-white/45 tabular-nums">
										{fmt(r.start)} – {fmt(r.end)}
									</div>
									<p class="mt-1 line-clamp-3 text-white/55" title={r.description}>
										{r.description}
									</p>
								</li>
							{/each}
						</ol>
					{:else}
						<span class="text-white">{c.roles[0].title}</span>
						<p class="line-clamp-5 text-white/55" title={c.roles[0].description}>
							{c.roles[0].description}
						</p>
					{/if}
				</div>

				<!-- The axis runs underneath every card; dates hang below each stop -->
				<div class="relative mt-auto h-3" aria-hidden="true">
					<span class="absolute top-[5px] -right-3 left-0 h-0.5 {c.color.bg} opacity-60"></span>
					<span
						class="absolute top-0 left-0 h-3 w-3 rounded-full border-2 {c.color.border} {c.current
							? 'bg-darkest'
							: c.color.bg}"
					></span>
				</div>
				<div class="mt-2 flex flex-col text-xs tabular-nums">
					<span class={c.color.text}>{fmt(c.start)} – {fmt(c.end)}</span>
					<span class="text-white/35">{span(c.start, c.end)}</span>
				</div>
			</li>
		{/each}
	</HScroller>
</section>
