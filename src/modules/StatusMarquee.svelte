<script lang="ts">
  import { getContext } from "svelte";
  import Marquee from "../utils/Marquee.svelte"
  import type { StatusItem } from "$lib/types/status";

  import IconSpotify from "~icons/mdi/spotify";
  import IconPodcast from "~icons/mdi/microphone-variant";
  import IconTrophy from "~icons/material-symbols/emoji-events";
  import IconCommit from "~icons/mdi/source-commit";
  import IconFire from "~icons/mdi/fire";
  import IconBrain from "~icons/mdi/brain";
  import IconGame from "~icons/solar/gamepad-bold";

  type SpotifySummary = {
    listening?: {
      isPlaying: boolean;
      name: string;
      artists: string[];
      source: "now-playing" | "last-played";
    };
    podcast?: any;
    topWeek?: any;
  };

  type GitHubSummary = {
    commitsThisMonth?: number;
    currentStreak?: number;
  };

  const activityReady = getContext<() => boolean>("activity-ready");

  const spotify = getContext<SpotifySummary>("spotify-data");
  const github = getContext<GitHubSummary>("github-data");

  const statusItems = $derived.by<StatusItem[]>(() => {
    const items: StatusItem[] = [];

    items.push(
      {
        icon: IconBrain,
        colorClass: "text-green",
        label: "currently learning:",
        status: "español 🇲🇽"
      },
      {
        icon: IconGame,
        colorClass: "text-purple",
        label: "favorite game:",
        status: "super smash bros. melee"
      }
    );

    if (spotify?.listening?.name) {
      const artists = Array.isArray(spotify.listening.artists) ? spotify.listening.artists : [];
      items.push({
        icon: IconSpotify,
        colorClass: "text-green",
        label: spotify.listening.isPlaying ? "listening to:" : "last played:",
        status: spotify.listening.name,
        subLabel: artists.length ? `- ${artists.join(", ")}` : undefined
      });
    }

    if (spotify?.podcast?.name) {
      items.push({
        icon: IconPodcast,
        colorClass: "text-purple",
        label: "favorite podcast:",
        status: spotify.podcast.name
      });
    }

    if (spotify?.topWeek?.name) {
      const artists = Array.isArray(spotify.topWeek.artists) ? spotify.topWeek.artists : [];
      items.push({
        icon: IconTrophy,
        colorClass: "text-blue",
        label: "song of the week:",
        status: spotify.topWeek.name,
        subLabel: artists.length ? `- ${artists.join(", ")}` : undefined
      });
    }

    if (github?.commitsThisMonth) {
      items.push({
        icon: IconCommit,
        colorClass: "text-purple",
        label: "commits this month:",
        status: String(github.commitsThisMonth)
      });
    }

    if (github?.currentStreak) {
      items.push({
        icon: IconFire,
        colorClass: "text-orange",
        label: "current commit streak:",
        status: `${github.currentStreak} days`
      });
    }



    return items;
  });
  

</script>

<div class="status-strip overflow-hidden w-full relative border-t-1 border-dark pt-2">
  {#if activityReady?.() ?? true}
  <Marquee class="[--duration:40s] [--gap:2rem]">
    {#each statusItems as { icon, colorClass, label, status, subLabel }}
      {@const Icon = icon}
      <div class="flex space-x-2 items-center whitespace-nowrap">
        <Icon class={colorClass}/>
        <p class={colorClass}>
          <span class="">{label.toLowerCase()}</span>
          <span class="text-white">{status.toLowerCase()}</span>
          {#if subLabel}
            <span class={colorClass}>{subLabel.toLowerCase()}</span>
          {/if}
        </p>
      </div>
    {/each}
  </Marquee>
  {:else}
    <div class="flex h-[1lh] w-full items-center gap-8" role="status" aria-label="Loading activity">
      <span class="h-2 min-w-0 flex-1 rounded bg-white/15"></span>
      <span class="h-2 min-w-0 flex-[1.4] rounded bg-white/10"></span>
      <span class="h-2 min-w-0 flex-1 rounded bg-white/15"></span>
    </div>
  {/if}
  <div class="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-darkest"></div>
  <div class="pointer-events-none absolute inset-y-0 right-0 w-1/4 bg-gradient-to-l from-darkest"></div>
</div>