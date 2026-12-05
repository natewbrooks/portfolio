<script lang="ts">
	import { palettes, applyPalette } from '$lib/themes';
	import { ui } from '$lib/ui.svelte';

	let { compact = false }: { compact?: boolean } = $props();

	export function choose(id: string) {
		const root = document.documentElement;
		root.classList.add('palette-swap');
		ui.palette = applyPalette(id);
		setTimeout(() => root.classList.remove('palette-swap'), 400);
	}

	const swatch = (p: (typeof palettes)[number]) =>
		`background: conic-gradient(${p.colors.orange} 0 20%, ${p.colors.pink} 0 40%, ${p.colors.purple} 0 60%, ${p.colors.green} 0 80%, ${p.colors.blue} 0); box-shadow: inset 0 0 0 3px ${p.colors.darkest};`;
</script>

<div class="flex items-center gap-1.5" role="radiogroup" aria-label="Color palette">
	{#if !compact}
		<span class="mr-1 text-xs text-white/40">palette</span>
	{/if}
	{#each palettes as p}
		<button
			type="button"
			role="radio"
			aria-checked={ui.palette === p.id}
			aria-label={`${p.name} palette`}
			title={p.name}
			data-umami-event="palette-change"
			data-umami-event-palette={p.id}
			onclick={() => choose(p.id)}
			class="palette-dot relative h-4 w-4 rounded-full border transition-transform hover:scale-125 hover:opacity-100"
			class:border-white={ui.palette === p.id}
			class:border-transparent={ui.palette !== p.id}
			class:scale-110={ui.palette === p.id}
			style={swatch(p)}
		></button>
	{/each}
</div>
