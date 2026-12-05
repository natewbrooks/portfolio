<script lang="ts">
  import { setContext } from "svelte";
  import { ui } from '$lib/ui.svelte';
  import AboutClassic from '../../sections/variants/AboutClassic.svelte';
  import AboutLead from '../../sections/variants/AboutLead.svelte';
  import WorkClassic from '../../sections/variants/WorkClassic.svelte';
  import WorkGantt from '../../sections/variants/WorkGantt.svelte';
  import WorkRail from '../../sections/variants/WorkRail.svelte';
  import ProjectsClassic from '../../sections/variants/ProjectsClassic.svelte';
  import ProjectsCards from '../../sections/variants/ProjectsCards.svelte';
  import Certifications from '../../sections/Certifications.svelte';
  import Education from '../../sections/Education.svelte';

  type SpotifyData = {
    listening?: any;
    topWeek?: any;
    podcast?: any;
  };

  type GitHubData = {
    commitsThisMonth?: number;
    currentStreak?: number;
  };

  let { spotify, github }: { spotify: SpotifyData; github: GitHubData } = $props();
  
  // Set contexts for child components
  setContext('spotify-data', spotify);
  setContext('github-data', github);
</script>

<br/>
<div class="px-4 lg:px-0">
    <div class="flex flex-col gap-10 py-2 md:px-0">
        {#if ui.v.bio === 'classic'}<AboutClassic />{:else}<AboutLead />{/if}

        {#if ui.v.work === 'classic'}<WorkClassic />
        {:else if ui.v.work === 'rail'}<WorkRail />
        {:else}<WorkGantt />{/if}

        {#if ui.v.projects === 'classic'}<ProjectsClassic />
        {:else}<ProjectsCards layout={ui.v.projects} />{/if}

        <div class="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8">
            <Education />
            <Certifications />
        </div>
    </div>
</div>
