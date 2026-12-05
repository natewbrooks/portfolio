<script lang="ts">
	import SectionHeader from '../../modules/SectionHeader.svelte';
	import HScroller from '../../modules/HScroller.svelte';
	import { reveal } from '$lib/reveal';
	import { workExperience } from '$lib/types/work';
	import { roles, fmt } from '$lib/workTimeline';
</script>

<section id="work">
	<SectionHeader index="02" title="work" color="text-green" count={workExperience.length}>
		<span class="text-xs text-white/35">newest → oldest</span>
	</SectionHeader>

	<HScroller label="Work timeline">
		{#each roles as r, i}
			<li class="relative w-[78%] shrink-0 snap-start pt-7 sm:w-[46%] md:w-[250px]" use:reveal={{ axis: 'x', delay: i * 70 }}>
				<!-- the rail: one continuous line through every stop -->
				<span class="absolute top-[11px] -right-3 left-0 h-0.5 {r.color.bg} opacity-60" aria-hidden="true"></span>
				<span
					class="absolute top-[6px] left-0 h-3 w-3 rounded-full border-2 {r.color.border} {r.current
						? 'bg-darkest'
						: r.color.bg}"
					aria-hidden="true"
				></span>
				<div class="flex h-full flex-col gap-1 pr-2">
					<span class="text-xs {r.color.text} tabular-nums">
						{fmt(r.start)} – {fmt(r.end)} <span class="text-white/35">· {r.length}</span>
					</span>
					{#if r.url}
						<a href={r.url} target="_blank" rel="noopener noreferrer" class="font-bold {r.color.text} hover:underline underline-offset-4">{r.company}</a>
					{:else}
						<span class="font-bold {r.color.text}">{r.company}</span>
					{/if}
					<span class="text-white">{r.title}</span>
					<p class="line-clamp-5 text-white/55" title={r.description}>{r.description}</p>
				</div>
			</li>
		{/each}
	</HScroller>
</section>
