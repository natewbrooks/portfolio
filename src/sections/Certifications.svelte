<script lang="ts">
	import { certifications } from '$lib/types/certs';
	import SectionHeader from '../modules/SectionHeader.svelte';
</script>

<section id="certifications">
	<SectionHeader title="certifications" color="text-purple" count={certifications.length} />
	<ul class="flex flex-col gap-3">
		{#each certifications as cert, i}
			<li class="border-l-2 border-purple pl-4">
				<!-- Same layout as education: issuer and date on one line, then the name. -->
				<div class="flex flex-wrap items-baseline justify-between gap-x-3">
					<span class="font-bold text-purple">{cert.issuer}</span>
					<span class="text-xs text-white/60 tabular-nums">{cert.date.toLowerCase()}</span>
				</div>
				<p class="text-white">{cert.name}</p>
			</li>
		{/each}
	</ul>
</section>
