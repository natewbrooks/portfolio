<script lang="ts">
	import type { Component } from 'svelte';
	import ThemeToggle from './ThemeToggle.svelte';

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

	// Always in view; the page has extra room at the bottom to scroll past it.
</script>

<nav
	aria-label="Main navigation"
	class="dock fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 md:hidden"
>
	<div
		class="relative flex items-stretch gap-1 rounded-2xl border border-white/10 bg-dark p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.06)]"
	>
		{#each tabs as { activeIcon: ActiveIcon, name, colorClass, getIsActive, onClick, getAriaLabel }}
			{@const active = getIsActive()}
			<button
				type="button"
				onclick={onClick}
				aria-label={getAriaLabel()}
				aria-current={active ? 'page' : undefined}
				data-umami-event="nav-click"
				data-umami-event-tab={name}
				class={`relative flex min-w-16 flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-xs transition-colors ${colorClass} ${active ? 'bg-current/10' : ''}`}
			>
				<!-- Filled icons throughout; the active tab gets a tint and a glowing bar in its own color. -->
				{#if active}
					<span class="absolute inset-x-4 top-0 h-0.5 rounded-full bg-current shadow-[0_0_8px_currentColor]" aria-hidden="true"></span>
				{/if}
				<ActiveIcon class="h-5 w-5" />
				<span>{name}</span>
			</button>
		{/each}
		<span class="my-2 w-px bg-white/10" aria-hidden="true"></span>
		<ThemeToggle variant="dock" />
	</div>
</nav>

<style>
	.dock {
		padding-bottom: max(0.75rem, env(safe-area-inset-bottom));
	}
</style>
