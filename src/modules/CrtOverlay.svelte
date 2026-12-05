<script lang="ts">
	import { onMount } from 'svelte';

	// The vignette is drawn per pixel with built-in dithering. A CSS radial
	// gradient this dark spans only a few 8-bit shades, and Firefox draws those
	// as hard-edged rings; computing it here gives every engine the same smooth falloff.
	let canvas: HTMLCanvasElement;
	// Until the canvas is drawn, a CSS copy of the vignette shows (app.css).
	let drawn = $state(false);

	onMount(() => {
		const root = document.documentElement;
		let frame = 0;

		const draw = () => {
			const w = Math.max(1, Math.round(canvas.clientWidth));
			const h = Math.max(1, Math.round(canvas.clientHeight));
			canvas.width = w;
			canvas.height = h;
			const ctx = canvas.getContext('2d');
			if (!ctx) return;
			const vig = parseFloat(getComputedStyle(canvas).getPropertyValue('--vig')) || 0.36;
			const img = ctx.createImageData(w, h);
			const px = img.data;
			const rx = 0.8 * w;
			const ry = 0.8 * h;
			const cx = w / 2;
			const cy = h / 2;
			// Darkening starts at 35% of the ellipse radius and peaks at 118%.
			const from = 0.35;
			const span = 1.18 - from;
			for (let y = 0; y < h; y++) {
				const dy = (y + 0.5 - cy) / ry;
				for (let x = 0; x < w; x++) {
					const dx = (x + 0.5 - cx) / rx;
					let t = (Math.sqrt(dx * dx + dy * dy) - from) / span;
					if (t <= 0) continue;
					if (t > 1) t = 1;
					const a = vig * t * t * (3 - 2 * t) * 255;
					// Triangular noise of about one output shade hides the 8-bit steps.
					const n = (Math.random() + Math.random() - 1) * 8;
					const v = Math.round(a + n);
					px[(y * w + x) * 4 + 3] = v < 0 ? 0 : v > 255 ? 255 : v;
				}
			}
			ctx.putImageData(img, 0, 0);
			drawn = true;
		};

		const schedule = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(draw);
		};

		draw();
		const ro = new ResizeObserver(schedule);
		ro.observe(canvas);
		// Palettes set their own vignette strength.
		const mo = new MutationObserver(schedule);
		mo.observe(root, { attributes: true, attributeFilter: ['data-palette'] });
		return () => {
			cancelAnimationFrame(frame);
			ro.disconnect();
			mo.disconnect();
		};
	});
</script>

<div class="crt-fx" class:drawn aria-hidden="true">
	<canvas bind:this={canvas} class="crt-vignette"></canvas>
</div>
