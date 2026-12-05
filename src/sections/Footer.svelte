<!-- How this site is built and checked: the CI/CD note. -->
<script lang="ts">
	import IconPipeline from '~icons/mdi/source-branch-check';
</script>

<footer class="border-t border-white/10 pt-4 text-xs text-white/65">
	<p class="flex items-start gap-2">
		<IconPipeline class="mt-0.5 h-4 w-4 shrink-0 text-green" />
		<span>
			<span class="text-green">ci/cd:</span> every push is type-checked, built and tested in
			Chromium by GitHub Actions: zero layout shift on slow connections, server-rendered activity,
			SEO tags, and Lighthouse floors of 100 for accessibility and SEO and 90+ for mobile performance.
			Built with SvelteKit and Tailwind;
			<a
				href="https://github.com/natewbrooks/portfolio"
				target="_blank"
				rel="noopener noreferrer"
				class="text-green underline decoration-dotted underline-offset-4 hover:decoration-solid"
				>source on github</a
			>.
		</span>
	</p>
</footer>
