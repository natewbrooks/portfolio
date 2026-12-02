<script lang="ts">
    import { onMount, onDestroy } from "svelte";

    const BIRTHDAY = new Date("2004-07-01T00:00:00");
    const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;

    function calcExactAge(): string {
        return ((Date.now() - BIRTHDAY.getTime()) / MS_PER_YEAR).toFixed(10);
    }

    let exactAge = $state(calcExactAge());
    let intervalId: ReturnType<typeof setInterval> | null = null;

    onMount(() => {
        intervalId = setInterval(() => {
            exactAge = calcExactAge();
        }, 30);
    });
    onDestroy(() => {
        if (intervalId) clearInterval(intervalId);
    });
</script>

<div>
    <p class="pb-4">
        Hello! I'm <span class="text-orange">{exactAge}</span> years old, a software engineer with a background in full-stack development, cybersecurity, cloud infrastructure, and systems architecture. At <a href="#work" class="text-green hover:underline">GoPanda</a>, I implement features for a production e-commerce and auction platform, review pull requests, and perform QA. My work includes real-time bidding, payment integrations, administrative tools, and customer-facing features.
        <br /><br />
        I earned my <a href="#school" class="text-blue hover:underline">Computer Science degree</a> at <a href="#school" class="text-blue hover:underline">Towson University</a> with a 3.8 GPA, and gained experience in network automation, cloud infrastructure, and enterprise cybersecurity at <a href="#work" class="text-green hover:underline">Fortinet Federal</a> and <a href="#work" class="text-green hover:underline">Kite Technology Group</a>.
        <br /><br />
        I started programming at age 10, building Minecraft plugins. That curiosity grew into recreating games, developing websites, and exploring new technology through <a href="#projects" class="text-pink hover:underline">independent projects</a>. I’m currently learning ways to leverage AI to automate repetitive work and take the tedium out of my day-to-day tasks. I'm drawn to meaningful problems and complex technical challenges, and want to make a lasting impact through the software I build and the people I work alongside.
    </p>
</div>
