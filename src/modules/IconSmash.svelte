<!-- Smash Bros. emblem: a red disc split by a vertical and a horizontal bar.
     The bars are painted in the page background (no mask, so the marquee's
     duplicated copies never share an id). -->
<script lang="ts">
	let { class: className = '' }: { class?: string } = $props();
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	viewBox="14 14 520 520"
	width="1em"
	height="1em"
	class={className}
	style="vertical-align: -0.125em"
	aria-hidden="true"
>
	<circle cx="274" cy="274" r="260" fill="#e10f04" />
	<rect x="108" y="0" width="122" height="550" fill="var(--color-darkest)" />
	<rect x="0" y="310" width="550" height="48" fill="var(--color-darkest)" />
</svg>
