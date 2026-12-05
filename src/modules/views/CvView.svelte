<script lang="ts">
  import { getContext, onMount } from "svelte";
  import IconDownload from "~icons/mdi/download";
  import IconOpenNew from "~icons/mdi/open-in-new";
  import IconHome from "~icons/mdi/home";

  const pdfUrl = "Nathaniel Brooks Resume.pdf";
  
  const navigateToHome = getContext<() => void>("navigateToHome");

  // Keep the CRT effect on the page but cut it out over the PDF itself:
  // publish the embed's viewport rect for the overlay's clip-path hole.
  let pdf: HTMLElement;
  onMount(() => {
    const root = document.documentElement;
    let frame = 0;
    const track = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = pdf.getBoundingClientRect();
        root.style.setProperty("--hx1", `${r.left}px`);
        root.style.setProperty("--hy1", `${r.top}px`);
        root.style.setProperty("--hx2", `${r.right}px`);
        root.style.setProperty("--hy2", `${r.bottom}px`);
      });
    };
    track();
    root.classList.add("crt-hole");
    const ro = new ResizeObserver(track);
    ro.observe(pdf);
    addEventListener("scroll", track, { passive: true });
    addEventListener("resize", track);
    // The view slides in on navigation, so follow it for the first moments.
    const settle = setInterval(track, 50);
    setTimeout(() => clearInterval(settle), 1200);
    return () => {
      root.classList.remove("crt-hole");
      ro.disconnect();
      removeEventListener("scroll", track);
      removeEventListener("resize", track);
      clearInterval(settle);
      cancelAnimationFrame(frame);
    };
  });
</script>

<div class="relative py-4 px-4 h-full flex flex-col space-y-2 min-h-screen">
    <div class="sticky top-0 w-full flex items-center justify-between bg-darkest py-2 z-10">
        <span class="text-orange font-bold">my resume</span>
        <div class="flex items-center space-x-4">
            <a 
                href={pdfUrl} 
                download="NathanielBrooksResume.pdf"
                data-umami-event="resume-download"
                class="text-green hover:text-green/80 transition-colors flex items-center space-x-1"
                aria-label="Download resume"
            >
                <IconDownload class="w-5 h-5" />
                <span class="hidden sm:inline text-sm">download</span>
            </a>
            <a 
                href={pdfUrl} 
                target="_blank"
                data-umami-event="resume-open-new-tab"
                class="text-blue hover:text-blue/80 transition-colors flex items-center space-x-1"
                aria-label="Open resume in new tab"
            >
                <IconOpenNew class="w-5 h-5" />
                <span class="hidden sm:inline text-sm">open in new tab</span>
            </a>
            <button 
                onclick={() => navigateToHome?.()}
                class="text-pink hover:text-pink/80 transition-colors flex items-center space-x-1 cursor-pointer"
                aria-label="Return to home"
            >
                <IconHome class="w-5 h-5" />
                <span class="hidden sm:inline text-sm">return</span>
            </button>
        </div>
    </div>
    <!-- No viewer toolbar: it slid the document down 56px after load (a layout
         shift), and the download / new-tab buttons above already cover it. -->
    <embed bind:this={pdf} src={`${pdfUrl}#toolbar=0&navpanes=0&view=FitH`} class="w-full flex-1 rounded-sm" style="min-height: 80vh;">
</div>
