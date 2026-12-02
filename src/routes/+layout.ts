import type { LayoutLoad } from './$types';

// Activity is loaded after mount so external services cannot delay the page.
export const load: LayoutLoad = () => ({ spotify: {}, github: {} });
