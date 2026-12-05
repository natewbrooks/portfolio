<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { projects, TechIcons, type TECH } from '$lib/types/project';
	import { ui } from '$lib/ui.svelte';
	import { reveal } from '$lib/reveal';
	import IconChevron from '~icons/mdi/chevron-down';

	const BIRTHDAY = new Date('2004-07-01T00:00:00');
	const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;

	function calcExactAge(): string {
		return ((Date.now() - BIRTHDAY.getTime()) / MS_PER_YEAR).toFixed(10);
	}

	let exactAge = $state(calcExactAge());
	let intervalId: ReturnType<typeof setInterval> | null = null;
	let expanded = $state(false);

	onMount(() => {
		intervalId = setInterval(() => {
			exactAge = calcExactAge();
		}, 30);
	});
	onDestroy(() => {
		if (intervalId) clearInterval(intervalId);
	});

	// Most-used technologies across projects, so the stack reflects real work.
	const stack = Object.entries(
		projects.reduce<Record<string, number>>((acc, p) => {
			for (const t of p.technologies) acc[t] = (acc[t] ?? 0) + 1;
			return acc;
		}, {})
	)
		.sort((a, b) => b[1] - a[1])
		.slice(0, 10) as [TECH, number][];

	function filterBy(tech: string) {
		ui.techFilter = ui.techFilter === tech ? '' : tech;
		document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}
</script>

<section id="about" class="flex flex-col gap-4">
	<p use:reveal>
		Hello! I'm <span class="text-orange tabular-nums">{exactAge}</span> years old, a software engineer
		at <a href="#work" class="text-green hover:underline">GoPanda</a> building a production e-commerce
		and auction platform: real-time bidding, payment integrations, admin tools, and customer-facing
		features. I hold a <a href="#school" class="text-blue hover:underline">Computer Science degree</a>
		from <a href="#school" class="text-blue hover:underline">Towson University</a> (3.8 GPA) and have
		worked in cloud and cybersecurity at
		<a href="#work" class="text-green hover:underline">Fortinet Federal</a> and
		<a href="#work" class="text-green hover:underline">Kite Technology Group</a>.
	</p>

	<div class="accordion" class:open={expanded} id="about-more" aria-hidden={!expanded}>
		<div class="overflow-hidden">
			<div class="accordion-body flex flex-col gap-4">
				<p>
					Day to day I implement features, review pull requests, and perform QA. My background spans
					full-stack development, cybersecurity, cloud infrastructure, and systems architecture, with
					hands-on experience in network automation and enterprise security.
				</p>
				<p>
					I started programming at age 10, building Minecraft plugins. That curiosity grew into
					recreating games, developing websites, and exploring new technology through
					<a href="#projects" class="text-pink hover:underline" tabindex={expanded ? 0 : -1}
						>independent projects</a
					>. I’m currently learning ways to leverage AI to automate repetitive work and take the
					tedium out of my day-to-day tasks. I'm drawn to meaningful problems and complex technical
					challenges, and want to make a lasting impact through the software I build and the people I
					work alongside.
				</p>
			</div>
		</div>
	</div>

	<button
		type="button"
		class="flex w-fit items-center gap-1 text-xs text-white/50 hover:text-white"
		aria-expanded={expanded}
		aria-controls="about-more"
		data-umami-event="about-toggle"
		onclick={() => (expanded = !expanded)}
	>
		<IconChevron class="h-4 w-4 transition-transform duration-300 {expanded ? 'rotate-180' : ''}" />
		{expanded ? 'show less' : 'read more'}
	</button>

	<div class="flex flex-col gap-2" use:reveal={{ delay: 80 }}>
		<span class="text-xs text-white/40">stack <span class="text-white/25">· tap to filter projects</span></span>
		<ul class="flex flex-wrap gap-1.5">
			{#each stack as [tech, count], i}
				{@const Icon = TechIcons[tech]}
				<li use:reveal={{ delay: 120 + i * 35 }}>
					<button
						type="button"
						onclick={() => filterBy(tech)}
						aria-pressed={ui.techFilter === tech}
						data-umami-event="stack-filter"
						data-umami-event-tech={tech}
						class="flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs transition-colors {ui.techFilter ===
						tech
							? 'border-pink text-pink'
							: 'border-white/10 text-white/70 hover:border-white/30'}"
					>
						<Icon class="h-3.5 w-3.5" />
						{tech.toLowerCase()}
						<span class="text-white/35">{count}</span>
					</button>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.accordion {
		display: grid;
		grid-template-rows: 0fr;
		opacity: 0;
		transition:
			grid-template-rows 0.45s var(--ease-out-quint),
			opacity 0.35s ease;
		margin-top: -1rem;
	}
	.accordion.open {
		grid-template-rows: 1fr;
		opacity: 1;
		margin-top: 0;
	}
	.accordion-body {
		transform: translateY(-6px);
		transition: transform 0.45s var(--ease-out-quint);
	}
	.accordion.open .accordion-body {
		transform: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.accordion,
		.accordion-body {
			transition: none;
		}
	}
</style>
