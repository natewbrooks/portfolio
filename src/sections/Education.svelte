<script lang="ts">
	import { education } from '$lib/types/education';
	import SectionHeader from '../modules/SectionHeader.svelte';
</script>

<section id="school">
	<SectionHeader title="education" color="text-orange" count={education.length} />
	<ul class="flex flex-col gap-3">
		{#each education as edu, i}
			<li class="border-l-2 border-blue pl-4">
				<div class="flex flex-wrap items-baseline justify-between gap-x-3">
					<span class="font-bold text-blue">{edu.school}</span>
					<span class="text-xs text-white/60 tabular-nums"
						>{edu.startDate.toLowerCase()} – {edu.endDate.toLowerCase()}</span
					>
				</div>
				<p class="key-title text-white" style:--key="var(--color-blue)">{edu.major}</p>
				<p class="text-white/70">GPA: {edu.gpa}</p>
				{#if edu.highlights.length}
					<p class="text-white/65">{edu.highlights.join('; ')}</p>
				{/if}
			</li>
		{/each}
	</ul>
</section>
