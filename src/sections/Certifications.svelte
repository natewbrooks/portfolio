<script lang="ts">
	import { certifications } from "$lib/types/certs";

  const COLOR = {
    pink: { text: "text-pink", border: "border-pink" },
    purple: { text: "text-purple", border: "border-purple" },
    orange: { text: "text-orange", border: "border-orange" },
    blue: { text: "text-blue", border: "border-blue" },
  } as const;
</script>


<section id="certifications" class="">
  <span class="font-bold text-purple text-md md:text-lg">certifications <span class="text-xs font-normal text-white/60">({certifications.length})</span></span>
  <br/>
  <br/>
  <div class="max-h-[220px] overflow-y-auto ">
    <ul class="list-none ml-2 md:ml-4 flex flex-col space-y-1">
      {#each certifications as cert, i}
      {@const c = COLOR[(Object.keys(COLOR)[i % Object.keys(COLOR).length]) as keyof typeof COLOR]}
        <li class={` pl-4 gap-2 flex items-center`}>
          <time class={` ${c.text} font-bold`}>
            <span class="align-middle">{cert.date}</span> <span class="text-white font-normal align-middle">{cert.name}</span>
          </time>
           
            
        </li>
      {/each}
    </ul>
  </div>
  <br/>
</section>
