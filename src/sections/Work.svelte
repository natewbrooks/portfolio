<script lang="ts">
    import { workExperience } from "$lib/types/work";

    const COLOR = {
      purple: { text: "text-purple", border: "border-purple", bg: "bg-purple" },
      pink: { text: "text-pink", border: "border-pink", bg: "bg-pink" },
      orange: { text: "text-orange", border: "border-orange", bg: "bg-orange" },
      blue: { text: "text-blue", border: "border-blue", bg: "bg-blue" }
    } as const;

</script>

<section id="work">
  <span class="font-bold text-md md:text-lg text-green">work <span class="text-xs font-normal text-white/60">({workExperience.length})</span></span>
  <br/>
  <br/>
  <ul class="list-none ml-2 md:ml-4 flex-col">
      {#each workExperience as work, workIndex}
        {@const c = COLOR[work.colorClass as keyof typeof COLOR]}
        <li>
          <div class={`relative pl-[26px] pr-4 pt-2 pb-1 ${c.text} font-bold`}>
            {#if workIndex > 0}
              <span class={`absolute left-0 inset-y-0 border-l-2 ${c.border}`} aria-hidden="true"></span>
            {/if}
            {#if work.url}
              <a href={work.url} target="_blank" rel="noopener noreferrer" class="hover:underline underline-offset-4">{work.company}</a>
            {:else}
              {work.company}
            {/if}
          </div>
          <ul class="list-none flex-col">
            {#each work.roles as role, roleIndex}
              {@const isCurrent = role.date.end === "Present"}
              <li class="timeline-role relative pl-[26px] pr-4 pb-2">
                <span
                  class={`timeline-line absolute left-0 inset-y-0 border-l-2 ${c.border}`}
                  class:timeline-start={workIndex === 0 && roleIndex === 0}
                  class:timeline-end={workIndex === workExperience.length - 1 && roleIndex === work.roles.length - 1}
                  aria-hidden="true"
                ></span>
                <span
                  class={`timeline-dot absolute -left-[5px] top-[2px] md:top-[3.5px] w-3 h-3 rounded-full border-2 ${c.border} ${isCurrent ? "bg-darkest" : c.bg}`}
                  aria-hidden="true"
                ></span>
                <div class="flex flex-col md:flex-row md:items-center md:gap-2">
                  <span class="text-white">{role.title}</span>
                  <span class={`${c.text} opacity-60 text-sm`}><span class="hidden min-md:inline-block">|</span> {role.date.start} — {role.date.end}</span>
                </div>
                <p class="text-white/50 max-md:mt-1">{role.description}</p>
              </li>
            {/each}
          </ul>
        </li>
      {/each}
  </ul>
</section>

<style>
  .timeline-role { --dot-center: 8px; }
  .timeline-start { top: var(--dot-center); }
  .timeline-end { bottom: calc(100% - var(--dot-center)); }
  @media (min-width: 768px) {
    .timeline-role { --dot-center: 9.5px; }
  }
</style>
