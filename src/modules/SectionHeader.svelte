<script lang="ts">
	import type { Snippet } from 'svelte';
	import { reveal } from '$lib/reveal';

	let {
		index,
		title,
		color,
		count,
		children
	}: { index: string; title: string; color: string; count?: number; children?: Snippet } = $props();
</script>

<div class="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2" use:reveal>
	<h2 class="flex items-baseline gap-2 text-md md:text-lg">
		<span class={`${color} text-xs opacity-60`}>{index}</span>
		<span class={`${color} font-bold`}>{title}</span>
		{#if count !== undefined}
			<span class="text-xs text-white/50">({count})</span>
		{/if}
	</h2>
	<span class="hidden h-px min-w-6 flex-1 bg-white/10 sm:block" aria-hidden="true"></span>
	{#if children}
		<div class="flex w-full items-center gap-2 sm:w-auto">{@render children()}</div>
	{/if}
</div>
