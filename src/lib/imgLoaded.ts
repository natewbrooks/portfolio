// Marks an <img> as loaded so it can fade in over its placeholder. Images that
// finished before hydration (cached) are caught by the `complete` check.
export function imgLoaded(img: HTMLImageElement) {
	const done = () => img.classList.add('is-loaded');
	if (img.complete && img.naturalWidth > 0) done();
	img.addEventListener('load', done);
	img.addEventListener('error', done);
	return {
		destroy() {
			img.removeEventListener('load', done);
			img.removeEventListener('error', done);
		}
	};
}
