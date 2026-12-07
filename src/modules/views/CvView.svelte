<script lang="ts">
  import { onMount } from "svelte";
  import IconDownload from "~icons/mdi/download";
  import IconOpenNew from "~icons/mdi/open-in-new";

  const pdfUrl = "Nathaniel Brooks Resume.pdf";
  

  // Phones (Android Chrome among them) cannot show a PDF inside a page, so they
  // get a picture of the one-page resume that opens the real PDF when tapped.
  // Desktop browsers with a PDF viewer keep the embedded document.
  // 'auto' is the server render: the picture on phones, nothing yet on desktop.
  let mode = $state<"auto" | "embed" | "image">("auto");

  // Keep the CRT effect on the page but cut it out over the resume itself:
  // publish its viewport rect for the overlay's clip-path hole.
  let pdf: HTMLElement;
  let toolbar: HTMLElement;
  onMount(() => {
    mode = navigator.pdfViewerEnabled !== false && matchMedia("(min-width: 768px)").matches ? "embed" : "image";
    const root = document.documentElement;
    let frame = 0;
    const track = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = pdf.getBoundingClientRect();
        // Stop the hole under the sticky toolbar and the pinned header, so they keep the effect.
        const pinned = document.querySelector(".pinned-bar.pinned-shown")?.getBoundingClientRect().bottom ?? 0;
        const top = Math.min(r.bottom, Math.max(r.top, toolbar.getBoundingClientRect().bottom, pinned));
        root.style.setProperty("--hx1", `${r.left}px`);
        root.style.setProperty("--hy1", `${top}px`);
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
    // The pinned header slides in after the scroll that pins it.
    addEventListener("transitionend", track);
    // The view slides in on navigation, so follow it for the first moments.
    const settle = setInterval(track, 50);
    setTimeout(() => clearInterval(settle), 1200);
    return () => {
      root.classList.remove("crt-hole");
      ro.disconnect();
      removeEventListener("scroll", track);
      removeEventListener("resize", track);
      removeEventListener("transitionend", track);
      clearInterval(settle);
      cancelAnimationFrame(frame);
    };
  });
</script>

<div class="relative py-4 px-4 h-full flex flex-col space-y-2 min-h-screen">
    <div bind:this={toolbar} class="sticky top-0 w-full flex items-center justify-between bg-darkest py-2 z-10">
        <span class="text-orange font-bold">my resume</span>
        <div class="flex items-center gap-2">
            <a
                href={pdfUrl}
                download="NathanielBrooksResume.pdf"
                data-umami-event="resume-download"
                class="icon-glow flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-green transition-colors hover:bg-green/10"
            >
                <IconDownload class="h-4 w-4" />
                <span>download</span>
            </a>
            <a
                href={pdfUrl}
                target="_blank"
                data-umami-event="resume-open-new-tab"
                class="icon-glow flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-blue transition-colors hover:bg-blue/10"
            >
                <IconOpenNew class="h-4 w-4" />
                <span>open</span>
            </a>
        </div>
    </div>
    <!-- Desktop: the viewer has the page's own shape and fits it whole (view=Fit),
         so the resume never scrolls inside it. No viewer toolbar: it slid the
         document down 56px after load (a layout shift), and the download /
         new-tab buttons above already cover it. -->
    <div
      bind:this={pdf}
      class="flex flex-col {mode === 'embed' ? 'w-full aspect-[8.5/11]' : mode === 'auto' ? 'w-full md:min-h-[80vh]' : 'w-full'}"
    >
      {#if mode === "embed"}
        <embed src={`${pdfUrl}#toolbar=0&navpanes=0&view=Fit`} type="application/pdf" class="w-full flex-1 rounded-sm">
      {:else}
        <a
          href={pdfUrl}
          target="_blank"
          data-umami-event="resume-image-open"
          class="block w-full {mode === 'auto' ? 'md:hidden' : ''}"
          aria-label="Open resume PDF"
        >
          <img
            src="/resume-900.webp"
            srcset="/resume-900.webp 900w, /resume-1400.webp 1400w"
            sizes="(min-width: 768px) 736px, 100vw"
            width="900"
            height="1165"
            alt="Nathaniel Brooks's resume"
            class="h-auto w-full rounded-sm bg-white"
            fetchpriority="high"
          />
        </a>
      {/if}
    </div>
</div>
