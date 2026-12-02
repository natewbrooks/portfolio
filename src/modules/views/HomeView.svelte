<script lang="ts">
  import { setContext } from "svelte";
  import Projects from '../../sections/Projects.svelte';
  import Work from '../../sections/Work.svelte';
  import Certifications from '../../sections/Certifications.svelte';
  import About from '../../sections/About.svelte';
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
    <div class="flex flex-col gap-7 py-2 md:px-0">
        <About/>
        <Work />
        <Projects />
        <Education/>
        <Certifications />
    </div>
</div>
