<script lang="ts">
	import { onMount } from 'svelte';
	import type { Project } from '$lib/types/project';
	import IconLeft from '~icons/mdi/chevron-left';
	import IconOpen from '~icons/mdi/open-in-new';

	let { project, onexit }: { project: Project; onexit: () => void } = $props();

	let view: HTMLElement;
	let iframe: HTMLIFrameElement;
	let circle: Animation | undefined;
	const entries = history.length;

	const CLOSED = 'circle(0% at 50% 50%)';

	/** The app loads and draws itself out of sight first, so the circle uncovers the real thing. */
	const reveal = () => {
		if (circle) return;
		circle = view.animate(
			{ clipPath: [CLOSED, 'circle(71% at 50% 50%)'] },
			{
				duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1200,
				easing: 'cubic-bezier(0.33, 1, 0.68, 1)',
				fill: 'both'
			}
		);
		circle.onfinish = () => (circle!.playbackRate < 0 ? onexit() : iframe.focus());
	};

	/** Runs the circle back from where it is. */
	const exit = () => {
		if (!circle) return onexit();
		if (circle.playbackRate < 0) return;
		// Pages opened inside the app would otherwise stay in the back button
		const extra = history.length - entries;
		if (extra > 0) history.go(-extra);
		circle.reverse();
	};

	onMount(() => {
		const slow = setTimeout(reveal, 6000);
		return () => clearTimeout(slow);
	});
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && exit()} />

<div
	bind:this={view}
	class="fixed inset-0 z-[110] flex flex-col bg-dark pt-[env(safe-area-inset-top)] text-white"
	style:clip-path={CLOSED}
	role="dialog"
	aria-modal="true"
	aria-label={project.name}
>
	<div class="grid h-9 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 px-2 text-sm whitespace-nowrap">
		<button type="button" class="flex items-center gap-1 justify-self-start hover:underline" onclick={exit}>
			<IconLeft class="h-5 w-5" /><span>Back<span class="hidden sm:inline">&nbsp;to natewbrooks.com</span></span>
		</button>
		<span class="truncate font-bold">{project.name}</span>
		<a href={project.link} target="_blank" rel="noopener noreferrer" aria-label="Open in a new tab" class="justify-self-end p-1 text-white/65 hover:text-white">
			<IconOpen class="h-4 w-4" />
		</a>
	</div>
	<iframe
		bind:this={iframe}
		src={project.link}
		title={project.name}
		allow="autoplay; clipboard-write; fullscreen; gamepad; web-share"
		class="min-h-0 w-full flex-1 bg-white"
		onload={() => setTimeout(reveal, 800)}
	></iframe>
</div>
