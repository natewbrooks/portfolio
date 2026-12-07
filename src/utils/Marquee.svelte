<script module lang="ts">
  /** Where the loop was when the marquee last unmounted, so switching views resumes it there. */
  let resumeAt = 0;
</script>

<script lang="ts">
  import { onMount } from "svelte";
  import { cn } from "$lib/utils";
  
  export let pauseOnHover: boolean = false;
  export let vertical: boolean = false;
  export let reverse: boolean = false;
  let className: any = "";
  export { className as class };

  let container: HTMLDivElement;

  onMount(() => {
    const copies = [...container.querySelectorAll<HTMLElement>('.marquee-copy')];
    // First load keeps the clock the server-rendered strip already started.
    if (resumeAt) {
      for (const copy of copies) {
        const running = copy.getAnimations()[0];
        if (running) running.currentTime = resumeAt;
      }
    }
    const extent = () => vertical ? copies[0].offsetHeight : copies[0].offsetWidth;
    let previousExtent = extent();
    const observer = new ResizeObserver(() => {
      const nextExtent = extent();
      if (nextExtent === previousExtent || !nextExtent) return;
      const animation = copies[0].getAnimations()[0];
      if (animation?.effect) {
        const timing = animation.effect.getComputedTiming();
        // Preserve pixels travelled when fonts, viewport, or appended activity change the loop width.
        const progress = ((Number(timing.progress ?? 0) * previousExtent) % nextExtent) / nextExtent;
        const time = (reverse ? 1 - progress : progress) * Number(timing.duration);
        for (const copy of copies) {
          const running = copy.getAnimations()[0];
          if (running) running.currentTime = time;
        }
      }
      previousExtent = nextExtent;
    });
    observer.observe(copies[0]);
    // The loop's clock keeps running in a background tab, so it would jump ahead
    // on return: hold it while the page is hidden instead.
    const hold = () => {
      for (const copy of copies) copy.getAnimations()[0]?.[document.hidden ? "pause" : "play"]();
    };
    document.addEventListener("visibilitychange", hold);
    return () => {
      document.removeEventListener("visibilitychange", hold);
      observer.disconnect();
      resumeAt = Number(copies[0].getAnimations()[0]?.currentTime ?? 0);
    };
  });
</script>

<div
  bind:this={container}
  class={cn(
    "marquee group flex overflow-hidden [--duration:40s] [--gap:1rem]",
    {
      "flex-row": !vertical,
      "flex-col": vertical,
    },
    className
  )}
>
  <!-- Only 2 copies needed for seamless loop -->
  {#each [0, 1] as i}
    <div
      class={cn(
        "marquee-copy flex shrink-0 items-center will-change-transform",
        "[gap:var(--gap)]",
        {
          "animate-marquee flex-row min-w-full [padding-right:var(--gap)]": !vertical,
          "animate-marquee-vertical flex-col min-h-full [padding-bottom:var(--gap)]": vertical,
          "group-hover:[animation-play-state:paused]": pauseOnHover,
          "[animation-direction:reverse]": reverse,
        }
      )}
      aria-hidden={i > 0}
    >
      <slot />
    </div>
  {/each}
</div>
<!-- Runs during parse, before first paint: the loop follows the wall clock, so a
     reload picks up where the strip would be instead of restarting it. -->
{@html `<script>for(const c of document.currentScript.previousElementSibling.querySelectorAll('.marquee-copy')){const a=c.getAnimations()[0];if(a)a.currentTime=Date.now()%a.effect.getComputedTiming().duration}<\/script>`}
<style>
  @media (prefers-reduced-motion: reduce) {
    .marquee { overflow: auto; }
    .marquee-copy { animation: none; }
    .marquee-copy[aria-hidden="true"] { display: none; }
  }
</style>
