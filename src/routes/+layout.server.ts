import type { LayoutServerLoad } from './$types';
import { getActivity } from '$lib/server/activity';

// Activity comes from the server's warm cache, so the status strip is in the
// first HTML: no loading state and no client round trip.
export const load: LayoutServerLoad = async () => getActivity();
