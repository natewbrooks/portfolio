<!-- A tech logo by reference to the page's sprite (TechSprite), so each logo's
     paths are in the HTML once however many cards use it. -->
<script lang="ts">
	let { tech, class: className = '' }: { tech: string; class?: string } = $props();
	const id = $derived('tech-' + tech.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
</script>

<svg width="1.2em" height="1.2em" class={className} role="img" aria-label={tech}>
	<use href={'#' + id} />
</svg>
