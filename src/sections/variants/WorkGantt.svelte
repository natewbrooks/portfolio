<script lang="ts">
	import SectionHeader from '../../modules/SectionHeader.svelte';
	import { reveal } from '$lib/reveal';
	import { education } from '$lib/types/education';
	import { workExperience } from '$lib/types/work';
	import { roles, fmt, bar, years, pct, nowPct } from '$lib/workTimeline';

	let active = $state('');
	let expanded = $state<Record<string, boolean>>({});

	const companies = workExperience.map((w) => ({
		company: w.company,
		url: w.url,
		roles: roles.filter((r) => r.company === w.company)
	}));

	function focusRole(id: string) {
		active = id;
		const el = document.getElementById(id);
		if (el && window.matchMedia('(max-width: 767px)').matches)
			el.scrollIntoView({ behavior: 'smooth', block: 'center' });
	}
</script>

<section id="work">
	<SectionHeader index="02" title="work" color="text-green" count={workExperience.length} />

	<!-- Time-scaled overview: durations, gaps and overlap with school at a glance -->
	<div class="relative mb-6 select-none" use:reveal>
		<div class="relative ml-14 h-5 text-xs text-white/35">
			{#each years as y}
				<span class="absolute -translate-x-1/2" style:left="{pct(new Date(y, 0, 1))}%">{y}</span>
			{/each}
		</div>
		{#each [{ label: 'work', items: roles }, { label: 'school', items: [] }] as lane, laneIndex}
			<div class="flex items-center gap-2">
				<span class="w-12 shrink-0 text-right text-xs text-white/40">{lane.label}</span>
				<div class="relative h-7 flex-1 border-l border-white/10">
					{#each years as y}
						<span
							class="absolute inset-y-0 border-l border-dashed border-white/[0.06]"
							style:left="{pct(new Date(y, 0, 1))}%"
						></span>
					{/each}
					{#if laneIndex === 0}
						{#each roles as r, i}
							{@const b = bar(r.start, r.end)}
							<button
								type="button"
								class="bar absolute top-1 bottom-1 overflow-hidden rounded-sm border-r-2 border-darkest text-left {r.color
									.bg} {active && active !== r.id ? 'opacity-35' : ''}"
								style:left="{b.left}%"
								style:width="{b.width}%"
								style:--bar-delay="{200 + i * 90}ms"
								title="{r.company}: {r.title} ({fmt(r.start)} – {fmt(r.end)})"
								aria-label="{r.company}, {r.title}"
								onmouseenter={() => (active = r.id)}
								onmouseleave={() => (active = '')}
								onclick={() => focusRole(r.id)}
							>
								<span class="block truncate px-1 text-[10px] leading-5 font-bold text-darkest">
									{b.width > 9 ? r.company.toLowerCase() : ''}
								</span>
							</button>
						{/each}
					{:else}
						{#each education as e}
							{@const b = bar(e.startDate, e.endDate)}
							<a
								href="#school"
								class="bar absolute top-1 bottom-1 rounded-sm border border-blue/60 bg-blue/15"
								style:left="{b.left}%"
								style:width="{b.width}%"
								style:--bar-delay="100ms"
								title="{e.school}: {e.major}"
							>
								<span class="block truncate px-1.5 text-[10px] leading-5 text-blue">
									{e.school.toLowerCase()} · cs
								</span>
							</a>
						{/each}
					{/if}
					<span
						class="absolute -top-1 -bottom-1 w-px bg-white/50"
						class:now-line={laneIndex === 0}
						style:left="{nowPct}%"
						aria-hidden="true"
					></span>
				</div>
			</div>
		{/each}
		<span
			class="absolute -bottom-4 ml-14 -translate-x-1/2 text-[10px] text-white/45"
			style:left="calc((100% - 3.5rem) * {nowPct / 100})">now</span
		>
	</div>

	<!-- Detail list: keeps the familiar colored rail, dates move to a muted column -->
	<ul class="flex flex-col gap-4 md:ml-2">
		{#each companies as c, ci}
			<li use:reveal={{ delay: ci * 60 }}>
				<div class="relative border-l-2 pl-4 {c.roles[0].color.border}">
					<div class="font-bold {c.roles[0].color.text}">
						{#if c.url}
							<a href={c.url} target="_blank" rel="noopener noreferrer" class="hover:underline underline-offset-4"
								>{c.company}</a
							>
						{:else}
							{c.company}
						{/if}
					</div>
					<ul class="mt-1 flex flex-col gap-3">
						{#each c.roles as r}
							<li
								id={r.id}
								class="-ml-4 rounded-r-sm py-1 pl-4 transition-colors duration-300 {active === r.id
									? 'bg-white/[0.06]'
									: ''}"
								onmouseenter={() => (active = r.id)}
								onmouseleave={() => (active = '')}
							>
								<div class="flex flex-col gap-0.5 md:flex-row md:items-baseline md:justify-between md:gap-4">
									<span class="flex items-center gap-2 text-white">
										{r.title}
										{#if r.current}
											<span class="rounded-sm border px-1 text-[10px] leading-4 {r.color.border} {r.color.text}">current</span>
										{/if}
									</span>
									<span class="shrink-0 text-xs text-white/45 tabular-nums">
										{fmt(r.start)} – {fmt(r.end)} <span class="text-white/25">· {r.length}</span>
									</span>
								</div>
								<p class="mt-1 text-white/55 md:line-clamp-none" class:line-clamp-2={!expanded[r.id]}>
									{r.description}
								</p>
								<button
									type="button"
									class="mt-0.5 text-xs text-white/35 md:hidden"
									onclick={() => (expanded[r.id] = !expanded[r.id])}
									aria-expanded={!!expanded[r.id]}>{expanded[r.id] ? '− less' : '+ more'}</button
								>
							</li>
						{/each}
					</ul>
				</div>
			</li>
		{/each}
	</ul>
</section>

<style>
	.bar {
		transform-origin: left;
	}
	:global(.js) .bar {
		animation: bar-grow 0.9s var(--ease-out-quint) both;
		animation-delay: var(--bar-delay, 0ms);
		animation-play-state: paused;
	}
	:global(.js .revealed) .bar {
		animation-play-state: running;
	}
	:global(html.no-reveal) .bar {
		animation: none;
	}
	@keyframes bar-grow {
		from {
			transform: scaleX(0);
			opacity: 0;
		}
	}
	.now-line::after {
		content: '';
		position: absolute;
		top: -3px;
		left: -3px;
		width: 7px;
		height: 7px;
		border-radius: 9999px;
		background: var(--color-green);
		animation: pulse 2s ease-in-out infinite;
	}
	@keyframes pulse {
		50% {
			box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-green) 20%, transparent);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bar,
		.now-line::after {
			animation: none !important;
		}
	}
</style>
