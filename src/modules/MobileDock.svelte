<script lang="ts">
	import type { Component } from 'svelte';
	import IconPalette from '~icons/mdi/palette-outline';
	import { palettes, applyPalette } from '$lib/themes';
	import { ui } from '$lib/ui.svelte';

	type Tab = {
		icon: Component;
		activeIcon: Component;
		name: string;
		colorClass: string;
		getIsActive: () => boolean;
		onClick: () => void;
		getAriaLabel: () => string;
	};

	let { tabs }: { tabs: Tab[] } = $props();

	// Tuck the dock away while reading downward; bring it back on any upward scroll.
	let hidden = $state(false);
	let lastY = 0;
	let toast = $state('');
	let toastTimer: ReturnType<typeof setTimeout>;

	function onScroll() {
		const y = window.scrollY;
		const nearBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 40;
		if (Math.abs(y - lastY) < 6) return;
		hidden = y > lastY && y > 120 && !nearBottom;
		lastY = y;
	}

	function cyclePalette() {
		const index = palettes.findIndex((p) => p.id === ui.palette);
		const next = palettes[(index + 1) % palettes.length];
		const root = document.documentElement;
		root.classList.add('palette-swap');
		ui.palette = applyPalette(next.id);
		setTimeout(() => root.classList.remove('palette-swap'), 400);
		toast = next.name;
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => (toast = ''), 1200);
	}
</script>

<svelte:window onscroll={onScroll} />

<nav
	aria-label="Main navigation"
	class="dock fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 md:hidden"
	class:dock-hidden={hidden}
>
	<div
		class="relative flex items-stretch gap-1 rounded-2xl border border-white/10 bg-dark/85 p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.35)] backdrop-blur-md"
	>
		{#each tabs as { icon: Icon, activeIcon: ActiveIcon, name, colorClass, getIsActive, onClick, getAriaLabel }}
			{@const active = getIsActive()}
			<button
				type="button"
				onclick={onClick}
				aria-label={getAriaLabel()}
				aria-current={active ? 'page' : undefined}
				data-umami-event="nav-click"
				data-umami-event-tab={name}
				class={`flex min-w-16 flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-xs transition-colors ${colorClass} ${active ? 'bg-white/10' : 'opacity-70'}`}
			>
				{#if active}
					<ActiveIcon class="h-5 w-5" />
				{:else}
					<Icon class="h-5 w-5" />
				{/if}
				<span>{name}</span>
			</button>
		{/each}
		<span class="my-2 w-px bg-white/10" aria-hidden="true"></span>
		<button
			type="button"
			onclick={cyclePalette}
			aria-label={`Change color palette (current: ${ui.palette})`}
			data-umami-event="palette-cycle"
			class="flex min-w-14 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-xs text-green opacity-70"
		>
			<IconPalette class="h-5 w-5" />
			<span>colors</span>
		</button>
		{#if toast}
			<span
				class="toast absolute -top-9 right-0 rounded-md border border-white/10 bg-dark px-2 py-1 text-xs text-white"
				role="status">{toast}</span
			>
		{/if}
	</div>
</nav>

<style>
	.dock {
		padding-bottom: max(0.75rem, env(safe-area-inset-bottom));
		transition: transform 0.35s var(--ease-out-quint);
	}
	.dock-hidden {
		transform: translateY(130%);
	}
	.toast {
		animation: toast-in 0.2s ease-out;
	}
	@keyframes toast-in {
		from {
			opacity: 0;
			transform: translateY(4px);
		}
	}
</style>
