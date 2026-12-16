<!-- Every tech logo once, hidden, for TechIcon to reference with <use>. -->
<script lang="ts">
	import { TechIcons } from '$lib/types/project';
	const slug = (t: string) => 'tech-' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-');
</script>

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
	<defs>
		{#each Object.entries(TechIcons) as [tech, Icon]}
			<Icon id={slug(tech)} width="100%" height="100%" />
		{/each}
	</defs>
</svg>
