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

	// Tuck the dock away while reading downward; bring it back on any upward scroll.
	let hidden = $state(false);
	let lastY = 0;
	function onScroll() {
		const y = window.scrollY;
		const nearBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 40;
		if (Math.abs(y - lastY) < 6) return;
		hidden = y > lastY && y > 120 && !nearBottom;
		lastY = y;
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
		{#each tabs as { activeIcon: ActiveIcon, name, colorClass, getIsActive, onClick, getAriaLabel }}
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
				<!-- Filled icons throughout; the active tab is marked by its background. -->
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
		transition: transform 0.35s var(--ease-out-quint);
	}
	.dock-hidden {
		transform: translateY(130%);
	}
</style>
