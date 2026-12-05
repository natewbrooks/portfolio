<!-- GitHub mark with the cat drawn smaller inside a solid circle, so it sits in
     its circle the way the "in" sits in the LinkedIn mark. The circle is the
     same size as the stock mark's (83% of the box); the cat is a cut-out. -->
<script lang="ts">
	let { class: className = '' }: { class?: string } = $props();
	const uid = $props.id();
	const id = `gh-${uid}`;
	// Material Design Icons "github": a circle with the cat cut out of it.
	const mark =
		'M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.48c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33s1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.58.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2';
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	width="1.2em"
	height="1.2em"
	viewBox="0 0 24 24"
	class={className}
	style="vertical-align: -0.125em"
	aria-hidden="true"
>
	<mask {id}>
		<circle cx="12" cy="12" r="10" fill="#fff" />
		<!-- Shrunk copy of the mark: its circle punches a hole, its body fills
		     back in, leaving only the cat as the hole. -->
		<g transform="translate(12 10.87) scale(0.78) translate(-12 -12)">
			<circle cx="12" cy="12" r="9.4" fill="#000" />
			<path d={mark} fill="#fff" />
		</g>
	</mask>
	<circle cx="12" cy="12" r="10" fill="currentColor" mask="url(#{id})" />
</svg>
