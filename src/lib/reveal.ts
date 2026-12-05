import type { Action } from 'svelte/action';

type RevealOptions = { delay?: number; axis?: 'x' | 'y' } | undefined;

let observer: IntersectionObserver | undefined;

function getObserver() {
	observer ??= new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				entry.target.classList.add('revealed');
				observer?.unobserve(entry.target);
			}
		},
		{ rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
	);
	return observer;
}

// Content is visible without JavaScript; the hidden start state only applies
// under html.js (set in app.html), and reduced motion skips the transition.
export const reveal: Action<HTMLElement, RevealOptions> = (node, options) => {
	node.classList.add(options?.axis === 'x' ? 'reveal-x' : 'reveal');
	if (options?.delay) node.style.setProperty('--reveal-delay', `${options.delay}ms`);
	const io = getObserver();
	io.observe(node);
	return {
		destroy() {
			io.unobserve(node);
		}
	};
};
