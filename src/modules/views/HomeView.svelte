<script lang="ts">
  import Footer from '../../sections/Footer.svelte';
  import { setContext } from "svelte";
  import About from '../../sections/About.svelte';
  import Work from '../../sections/Work.svelte';
  import Projects from '../../sections/Projects.svelte';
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
        <About />
        <Work />
        <Projects />
        <div class="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8">
            <Education />
            <Certifications />
        </div>
        <Footer />
    </div>
</div>
