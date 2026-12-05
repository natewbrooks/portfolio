<script lang="ts">
	import { ui, variantOptions, setVariant, recommended, type Variants } from '$lib/ui.svelte';
	import PalettePicker from './PalettePicker.svelte';
	import IconFlask from '~icons/mdi/flask-outline';
	import IconClose from '~icons/mdi/close';

	let open = $state(true);
	const keys = Object.keys(variantOptions) as (keyof Variants)[];

	function apply(preset: 'current' | 'recommended') {
		for (const k of keys) {
			const value = preset === 'recommended' ? recommended[k] : (Object.keys(variantOptions[k])[0] as never);
			setVariant(k, value as never);
		}
	}
</script>

<!-- Design lab: only rendered with ?lab in the URL, for comparing options live -->
<div class="fixed top-3 right-3 z-[60] font-sans text-xs md:top-4 md:right-4">
	{#if open}
		<div class="w-64 rounded-lg border border-white/15 bg-dark/95 p-3 shadow-2xl backdrop-blur-md">
			<div class="mb-2 flex items-center justify-between">
				<span class="flex items-center gap-1 font-bold text-green"><IconFlask class="h-4 w-4" /> design lab</span>
				<button type="button" onclick={() => (open = false)} aria-label="Minimize lab" class="text-white/50"><IconClose class="h-4 w-4" /></button>
			</div>
			<div class="flex flex-col gap-2.5">
				{#each keys as k}
					<label class="flex flex-col gap-1">
						<span class="text-white/45">{k}</span>
						<select
							class="rounded border border-white/10 bg-darkest px-2 py-1 text-white"
							value={ui.v[k]}
							onchange={(e) => setVariant(k, e.currentTarget.value as never)}
						>
							{#each Object.entries(variantOptions[k]) as [value, label]}
								<option {value}>{label}</option>
							{/each}
						</select>
					</label>
				{/each}
				<div class="flex flex-col gap-1">
					<span class="text-white/45">palette · {ui.palette}</span>
					<PalettePicker compact />
				</div>
				<div class="mt-1 flex gap-2">
					<button type="button" class="flex-1 rounded border border-white/15 py-1 text-white/70" onclick={() => apply('current')}>all current</button>
					<button type="button" class="flex-1 rounded bg-green py-1 font-bold text-darkest" onclick={() => apply('recommended')}>recommended</button>
				</div>
			</div>
		</div>
	{:else}
		<button type="button" onclick={() => (open = true)} class="flex items-center gap-1 rounded-full border border-white/15 bg-dark/95 px-3 py-1.5 text-green shadow-xl" aria-label="Open design lab">
			<IconFlask class="h-4 w-4" /> lab
		</button>
	{/if}
</div>
