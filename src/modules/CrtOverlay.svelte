<script module lang="ts">
	/**
	 * Draws the vignette per pixel with built-in dithering. A CSS radial gradient
	 * this dark spans only a few 8-bit shades, and Firefox draws those as
	 * hard-edged rings; computing it here gives every engine the same smooth falloff.
	 * Self-contained: it is also inlined as a script so the first paint has it.
	 */
	function paint(canvas: HTMLCanvasElement) {
		const w = Math.max(1, Math.round(canvas.clientWidth));
		const h = Math.max(1, Math.round(canvas.clientHeight));
		canvas.width = w;
		canvas.height = h;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		// Full strength: lighter palettes fade the canvas (--vig in app.css).
		const vig = 0.56;
		const img = ctx.createImageData(w, h);
		const px = img.data;
		const rx = 0.8 * w;
		const ry = 0.8 * h;
		const cx = w / 2;
		const cy = h / 2;
		// Darkening starts at 35% of the ellipse radius and peaks at 118%.
		const from = 0.35;
		const span = 1.18 - from;
		// Tube shading on top: (16xy(1-x)(1-y))^0.2, the classic CRT shader term,
		// darkens along every edge into rounded corners so the glass reads as curved.
		const tube = (n: number) =>
			Float32Array.from({ length: n }, (_, i) => ((4 * (i + 0.5)) / n * (1 - (i + 0.5) / n)) ** 0.2);
		const tx = tube(w);
		const ty = tube(h);
		for (let y = 0; y < h; y++) {
			const dy = (y + 0.5 - cy) / ry;
			for (let x = 0; x < w; x++) {
				const dx = (x + 0.5 - cx) / rx;
				let t = (Math.sqrt(dx * dx + dy * dy) - from) / span;
				t = t <= 0 ? 0 : t > 1 ? 1 : t;
				const ell = vig * t * t * (3 - 2 * t);
				const edge = vig * (1 - tx[x] * ty[y]);
				const a = (1 - (1 - ell) * (1 - edge)) * 255;
				// Triangular noise of about one output shade hides the 8-bit steps.
				const n = (Math.random() + Math.random() - 1) * 8;
				const v = Math.round(a + n);
				px[(y * w + x) * 4 + 3] = v < 0 ? 0 : v > 255 ? 255 : v;
			}
		}
		ctx.putImageData(img, 0, 0);
	}

	// Runs while the page is parsed, before the first paint.
	const inline = `<script>(${paint})(document.currentScript.previousElementSibling)</` + `script>`;
</script>

<script lang="ts">
	import { onMount } from 'svelte';

	let canvas: HTMLCanvasElement;

	onMount(() => {
		let frame = 0;
		const schedule = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => paint(canvas));
		};
		// Mounted after start-up (CRT switched on), the inline script never ran.
		paint(canvas);
		const ro = new ResizeObserver(schedule);
		ro.observe(canvas);
		return () => {
			cancelAnimationFrame(frame);
			ro.disconnect();
		};
	});
</script>

<div class="crt-fx" aria-hidden="true">
	<canvas bind:this={canvas} class="crt-vignette"></canvas>
	{@html inline}
</div>
