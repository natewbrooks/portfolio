/** Downloads and plays a `<video data-src>` once it is on screen, after the page itself has loaded. */
export function playInView(video: HTMLVideoElement) {
	const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
	if (connection?.saveData || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	const observer = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return video.pause();
			if (!video.src) video.src = video.dataset.src!;
			// The still image stays when the browser blocks playback
			video.play().catch(() => {});
		},
		{ threshold: 0.5 }
	);
	const observe = () => observer.observe(video);
	if (document.readyState === 'complete') observe();
	else window.addEventListener('load', observe, { once: true });
	const show = () => video.classList.add('is-loaded');
	video.addEventListener('playing', show, { once: true });

	return {
		destroy() {
			window.removeEventListener('load', observe);
			observer.disconnect();
		}
	};
}
