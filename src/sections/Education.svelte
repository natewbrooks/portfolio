<script lang="ts">
	import { education } from '$lib/types/education';
	import { reveal } from '$lib/reveal';
	import SectionHeader from '../modules/SectionHeader.svelte';
</script>

<section id="school">
	<SectionHeader index="04" title="education" color="text-blue" count={education.length} />
	<ul class="flex flex-col gap-3">
		{#each education as edu, i}
			<li class="border-l-2 border-blue pl-4" use:reveal={{ delay: i * 60 }}>
				<div class="flex flex-wrap items-baseline justify-between gap-x-3">
					<span class="font-bold text-blue">{edu.school}</span>
					<span class="text-xs text-white/45 tabular-nums">{edu.startDate.toLowerCase()} – {edu.endDate.toLowerCase()}</span>
				</div>
				<p class="text-white">
					{edu.major} <span class="ml-1 rounded-sm border border-blue/40 px-1 text-xs text-blue">gpa {edu.gpa}</span>
				</p>
				<p class="text-white/50">{edu.highlights.join('; ')}</p>
			</li>
		{/each}
	</ul>
</section>
