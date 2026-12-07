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
  import IconMusic from "~icons/mdi/music";

  type SpotifySummary = {
    listening?: {
      isPlaying: boolean;
      name: string;
      artists: string[];
      source: "now-playing" | "last-played";
    };
    topWeek?: any;
  };

  type GitHubSummary = {
    commitsThisMonth?: number;
    currentStreak?: number;
  };

  const spotify = getContext<SpotifySummary>("spotify-data");
  const github = getContext<GitHubSummary>("github-data");

  const statusItems = $derived.by<StatusItem[]>(() => {
    const items: StatusItem[] = [];

    items.push(
      {
        icon: IconBrain,
        colorClass: "text-green",
        label: "currently learning:",
        status: "español",
        emoji: "🇲🇽"
      },
      {
        icon: IconGame,
        colorClass: "text-purple",
        label: "favorite game:",
        status: "super smash bros. melee"
      },
      {
        icon: IconPodcast,
        colorClass: "text-purple",
        label: "favorite podcast:",
        status: "the yard"
      },
      {
        icon: IconMusic,
        colorClass: "text-orange",
        label: "favorite song:",
        status: "nuestra canción"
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

<div class="status-strip overflow-hidden w-full relative rounded-md bg-dark py-2">
  <!-- Edges fade by mask, fully clear in the outer 1rem: overlays let glyphs show through. -->
  <Marquee class="[--duration:40s] [--gap:2rem] [mask-image:linear-gradient(to_right,transparent_1rem,#000_25%,#000_75%,transparent_calc(100%-1rem))]">
    {#each statusItems as { icon, colorClass, label, status, emoji, subLabel }}
      {@const Icon = icon}
      <div class="flex space-x-2 items-center whitespace-nowrap">
        <Icon class={colorClass}/>
        <p class={colorClass}>
          <span class="">{label.toLowerCase()}</span>
          <span class="text-white">{status.toLowerCase()}</span>
          {#if emoji}<span class="emoji-glow">{emoji}</span>{/if}
          {#if subLabel}
            <span class={colorClass}>{subLabel.toLowerCase()}</span>
          {/if}
        </p>
      </div>
    {/each}
  </Marquee>
</div>