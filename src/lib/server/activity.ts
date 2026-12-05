import { currentListening, favoritePodcastProxy, topTrackWeekBestEffort } from '$lib/server/spotify';
import { getCommitsThisMonth, getCurrentStreakDays } from '$lib/server/github';

// Live activity for the status strip, served from memory so pages never wait on
// Spotify or GitHub. Values refresh in the background; a request only waits
// (briefly) when the server has nothing yet, e.g. right after a cold start.

export type Activity = {
	spotify: { listening?: unknown; topWeek?: unknown; podcast?: unknown };
	github: { commitsThisMonth?: number; currentStreak?: number };
};

type Source = { key: string; ttl: number; load: () => Promise<unknown> };

const SOURCES: Source[] = [
	{ key: 'listening', ttl: 20_000, load: currentListening },
	{ key: 'topWeek', ttl: 300_000, load: topTrackWeekBestEffort },
	{ key: 'podcast', ttl: 1_800_000, load: favoritePodcastProxy },
	{ key: 'commitsThisMonth', ttl: 300_000, load: getCommitsThisMonth },
	{ key: 'currentStreak', ttl: 300_000, load: getCurrentStreakDays }
];

const store = new Map<string, { value: unknown; at: number }>();
const refreshing = new Map<string, Promise<void>>();

function refresh(source: Source): Promise<void> {
	const running = refreshing.get(source.key);
	if (running) return running;
	const job = source
		.load()
		.then((value) => {
			if (value != null) store.set(source.key, { value, at: Date.now() });
		})
		.catch(() => {
			// Keep the last good value; activity is optional.
		})
		.finally(() => refreshing.delete(source.key));
	refreshing.set(source.key, job);
	return job;
}

/** Start refreshing stale values without waiting for them. */
export function warmActivity() {
	for (const source of SOURCES) {
		const hit = store.get(source.key);
		if (!hit || Date.now() - hit.at > source.ttl) void refresh(source);
	}
}

/**
 * Current activity. Cached values return immediately (stale ones are refreshed
 * in the background); missing ones get at most `budgetMs` before the page goes
 * out without them, and the browser fills them in after load.
 */
export async function getActivity(budgetMs = 150): Promise<Activity> {
	const missing = SOURCES.filter((s) => !store.has(s.key));
	warmActivity();
	if (missing.length) {
		await Promise.race([
			Promise.all(missing.map((s) => refreshing.get(s.key))),
			new Promise((resolve) => setTimeout(resolve, budgetMs))
		]);
	}
	const value = (key: string) => store.get(key)?.value;
	const spotify: Activity['spotify'] = {};
	const github: Activity['github'] = {};
	for (const key of ['listening', 'topWeek', 'podcast'] as const) {
		if (store.has(key)) spotify[key] = value(key);
	}
	if (store.has('commitsThisMonth')) github.commitsThisMonth = value('commitsThisMonth') as number;
	if (store.has('currentStreak')) github.currentStreak = value('currentStreak') as number;
	return { spotify, github };
}
