import { json } from '@sveltejs/kit';
import { getActivity } from '$lib/server/activity';

// Whatever activity the server has, in one request. Never an error: missing
// services are simply left out.
export async function GET() {
	return json(await getActivity(3000), {
		headers: { 'Cache-Control': 'public, max-age=20' }
	});
}
