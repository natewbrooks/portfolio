<script lang="ts">
	import { certifications } from '$lib/types/certs';
	import { reveal } from '$lib/reveal';
	import SectionHeader from '../modules/SectionHeader.svelte';
</script>

<section id="certifications">
	<SectionHeader index="05" title="certifications" color="text-purple" count={certifications.length} />
	<ul class="flex flex-col gap-3">
		{#each certifications as cert, i}
			<li class="border-l-2 border-purple pl-4" use:reveal={{ delay: i * 60 }}>
				<span class="text-xs text-white/45 tabular-nums">{cert.date}</span>
				<p class="text-white">{cert.name}</p>
			</li>
		{/each}
	</ul>
</section>
