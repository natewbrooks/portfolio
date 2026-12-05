<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		title,
		color,
		count,
		children
	}: { title: string; color: string; count?: number; children?: Snippet } = $props();
</script>

<div class="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
	<h2 class="flex items-baseline gap-2 text-md md:text-lg">
		<span class={`${color} font-bold`}>{title}</span>
		{#if count !== undefined && count > 1}
			<span class="text-xs text-white/65">({count})</span>
		{/if}
	</h2>
	{#if children}
		<div class="flex w-full items-center gap-2 sm:w-auto">{@render children()}</div>
	{/if}
</div>
