<script lang="ts">
  // Inlined (a few KB) so the photo paints with the first HTML: no request to wait on.
  import avatar from "$lib/assets/nate-avatar.webp?inline";
  import { onMount } from "svelte";
  import { getContext } from "svelte";
  import IconGithub from "~icons/mdi/github";
  import IconMailFilled from "~icons/mdi/email";
  import IconCVFilled from "~icons/tabler/file-cv-filled";
  import IconLinkedin from "../modules/IconLinkedinCircle.svelte";
  import IconHomeFilled from "~icons/mdi/home";
  import StatusMarquee from "../modules/StatusMarquee.svelte";
  import ThemeToggle from "../modules/ThemeToggle.svelte";
  import MobileDock from "../modules/MobileDock.svelte";

  const getIsOnCvPage = getContext<() => boolean>("isOnCvPage");
  const getIsOnHomePage = getContext<() => boolean>("isOnHomePage");
  const getIsOnMailPage = getContext<() => boolean>("isOnMailPage");
  const getIsTransitioningToCv = getContext<() => boolean>("isTransitioningToCv");
  const getIsTransitioningToHome = getContext<() => boolean>("isTransitioningToHome");
  const getIsTransitioningToMail = getContext<() => boolean>("isTransitioningToMail");
  const navigateToCv = getContext<() => void>("navigateToCv");
  const navigateToHome = getContext<() => void>("navigateToHome");
  const navigateToMail = getContext<() => void>("navigateToMail");
  
  let isOnHomePage = $derived(getIsOnHomePage?.() ?? false);
  let isOnCvPage = $derived(getIsOnCvPage?.() ?? false);
  let isOnMailPage = $derived(getIsOnMailPage?.() ?? false);
  let isTransitioningToCv = $derived(getIsTransitioningToCv?.() ?? false);
  let isTransitioningToHome = $derived(getIsTransitioningToHome?.() ?? false);
  let isTransitioningToMail = $derived(getIsTransitioningToMail?.() ?? false);
  
  let homeTabActive = $derived((isOnHomePage && !isTransitioningToCv && !isTransitioningToMail) || isTransitioningToHome);
  let cvTabActive = $derived((isOnCvPage && !isTransitioningToHome && !isTransitioningToMail) || isTransitioningToCv);
  let mailTabActive = $derived((isOnMailPage && !isTransitioningToHome && !isTransitioningToCv) || isTransitioningToMail);
  
  // Social links (external)
  const socialLinks = [
    { 
      icon: IconGithub, 
      href: "https://github.com/natewbrooks", 
      label: "GitHub",
      colorClass: "text-white"
    },
    { 
      icon: IconLinkedin, 
      href: "https://www.linkedin.com/in/natewbrooks/", 
      label: "LinkedIn",
      colorClass: "text-blue"
    },
  ];

  // Navigation tabs (internal)
  const navTabs = [
    {
      activeIcon: IconHomeFilled,
      name: "home",
      colorClass: "text-orange border-orange",
      getIsActive: () => homeTabActive,
      onClick: () => !isOnHomePage && navigateToHome?.(),
      getAriaLabel: () => isOnHomePage ? "home page (active)" : "home page"
    },
    {
      activeIcon: IconCVFilled,
      name: "resume",
      colorClass: "text-pink border-pink",
      getIsActive: () => cvTabActive,
      onClick: () => isOnCvPage ? navigateToHome?.() : navigateToCv?.(),
      getAriaLabel: () => isOnCvPage ? "home page" : "resume page"
    },
    {
      activeIcon: IconMailFilled,
      name: "email",
      colorClass: "text-purple border-purple",
      getIsActive: () => mailTabActive,
      onClick: () => isOnMailPage ? navigateToHome?.() : navigateToMail?.(),
      getAriaLabel: () => isOnMailPage ? "home page" : "contact page"
    },
  ];
  
  // Desktop nav: one underline slides between the tabs' labels.
  let navEl: HTMLElement;
  let labels: HTMLElement[] = $state([]);
  let bar = $state<{ left: number; top: number; width: number } | null>(null);
  // Off for the first placement, so the bar appears in place instead of sliding in.
  let slide = $state(false);
  const activeTab = $derived(navTabs.findIndex((t) => t.getIsActive()));

  /** Moves the underline under the active tab's label. */
  function placeBar() {
    const el = labels[activeTab];
    if (el) bar = { left: el.offsetLeft, top: el.offsetTop + el.offsetHeight - 1, width: el.offsetWidth };
  }
  $effect(() => {
    placeBar();
    requestAnimationFrame(() => (slide = true));
  });
  onMount(() => {
    // Fonts and resizes move the labels.
    const ro = new ResizeObserver(placeBar);
    ro.observe(navEl);
    return () => ro.disconnect();
  });

  // Mobile: once the full header has scrolled away, a compact copy pins to the
  // top. It overlays the page (fixed), so showing it never moves the content.
  let headerEl: HTMLElement;
  let pinned = $state(false);
  // Rendered after start-up only: it is never visible on first paint, and this
  // keeps the inlined photo out of the HTML a second time.
  let mounted = $state(false);
  onMount(() => {
    mounted = true;
    const io = new IntersectionObserver(([entry]) => (pinned = !entry.isIntersecting), {
      rootMargin: "-56px 0px 0px 0px"
    });
    io.observe(headerEl);
    return () => io.disconnect();
  });

  function handleProfileClick() {
    if (isOnCvPage || isOnMailPage) {
      navigateToHome?.();
    } else {
      navigateToCv?.();
    }
  }
</script>

<header bind:this={headerEl} class="w-full pt-4 md:pt-12 space-y-2 pb-2 bg-darkest z-30">
  <div class="flex items-start w-full space-x-2 px-4 lg:px-0 flex-row justify-between">
    <div class="flex min-w-0 flex-col self-stretch md:self-auto text-start">
      <div>
      <span class="font-bold whitespace-nowrap text-[18px] min-[375px]:text-[21px] md:text-[20px] text-orange">nate w. brooks</span>
      <h1 class="text-pink font-bold">software engineer</h1>
      <h1 class="text-purple font-bold">@ <a href="http://www.gopanda.dev" target="_blank" rel="noopener noreferrer">gopanda</a></h1>
      </div>
      
      <div class="group mt-auto flex gap-4 pt-2 text-[28px] min-[375px]:gap-4 min-[375px]:text-[31px] md:mt-0 md:gap-2 md:pt-1 md:text-[18px]">
        {#each socialLinks as { icon: Icon, href, label, colorClass }}
          <a 
            {href} 
            target="_blank" 
            rel="noopener noreferrer"
            aria-label={label}
            class={`icon-glow w-fit sm:py-1 ${colorClass}`}
            data-umami-event="social-click"
            data-umami-event-platform={label}
          >
            <Icon />
          </a>
        {/each}
      </div>
      <nav bind:this={navEl} aria-label="Main navigation" class="icon-glow relative mt-3 hidden flex-wrap items-center gap-x-4 gap-y-1 md:flex">
        {#each navTabs as { activeIcon: ActiveIcon, name, colorClass, getIsActive, onClick, getAriaLabel }, i}
          <button
            onclick={onClick}
            aria-label={getAriaLabel()}
            aria-current={getIsActive() ? 'page' : undefined}
            data-umami-event="nav-click"
            data-umami-event-tab={name}
            class={`flex items-center gap-1 md:py-1 text-sm transition-colors ${colorClass}`}
          >
            <!-- Filled icons throughout, like the dock; the active tab is underlined. -->
            <ActiveIcon class="h-4 w-4" />
            <!-- Server-rendered stand-in for the sliding bar, so the underline is there on first paint. -->
            <span bind:this={labels[i]} class={!bar && getIsActive() ? 'shadow-[inset_0_-1px_0_currentColor]' : ''}>{name}</span>
          </button>
        {/each}
        {#if bar}
          <span
            aria-hidden="true"
            class="pointer-events-none absolute h-px bg-current {navTabs[activeTab]?.colorClass.split(' ')[0] ?? ''} {slide ? 'transition-[left,width,color] duration-500 ease-[var(--ease-out-quint)]' : ''}"
            style:left="{bar.left}px"
            style:top="{bar.top}px"
            style:width="{bar.width}px"
          ></span>
        {/if}
      </nav>
    </div>

    <!-- The portrait stands on the line above the activity strip (the negative
         bottom margin cancels the gap). On phones it also ignores the header's
         padding: flush with the top-right corner of the screen. -->
    <div class="group relative -mt-4 -mr-4 -mb-6 md:mt-0 md:mr-0 md:-mb-4 flex shrink-0 self-end items-start justify-end">
      <!-- Desktop: the theme switch sits level with the photo's top, just outside
           the page column on its right; where the margin is too narrow for that
           (under lg), it sits on the photo's left instead. -->
      <div class="absolute top-0 right-full mr-1 hidden md:block lg:right-auto lg:left-full lg:mr-0 lg:ml-2"><ThemeToggle variant="icon" /></div>
      <button
        onclick={handleProfileClick}
        data-umami-event="profile-pic-click"
        class="relative z-10 cursor-pointer"
      >
        <img
          src={avatar}
          class="avatar block w-[133px] h-[166px] min-[375px]:w-[163px] min-[375px]:h-[204px] md:w-[125px] md:h-[156px] select-none"
          draggable="false"
          alt="profile pic"
          width="163"
          height="204"
          loading="eager"
        />
      </button>
    </div>
  </div>

  <div class="pt-4 md:pt-2">
    <StatusMarquee />
  </div>
</header>

{#if mounted}
<div
  class="pinned-bar fixed inset-x-0 top-0 z-40 md:hidden"
  class:pinned-shown={pinned}
  aria-hidden={!pinned}
  inert={!pinned}
>
  <div class="flex items-center gap-3 border-b border-white/10 bg-darkest px-4 pb-2" style="padding-top: max(0.5rem, env(safe-area-inset-top))">
    <button
      type="button"
      class="flex min-w-0 flex-1 items-center gap-3 text-left"
      aria-label="Back to top"
      onclick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <img src={avatar} alt="" width="40" height="40" class="avatar h-10 w-10 shrink-0 object-cover object-top" draggable="false" />
      <span class="min-w-0 leading-tight">
        <span class="block truncate font-bold text-orange">nate w. brooks</span>
        <span class="block truncate text-xs font-bold text-pink">software engineer</span>
      </span>
    </button>
    <div class="flex shrink-0 gap-3.5 text-[23px]">
      {#each socialLinks as { icon: Icon, href, label, colorClass }}
        <a {href} target="_blank" rel="noopener noreferrer" aria-label={label} class={`icon-glow ${colorClass}`} data-umami-event="social-click" data-umami-event-platform={label}><Icon /></a>
      {/each}
    </div>
  </div>
</div>
{/if}

<MobileDock tabs={navTabs} />

<style>
  .pinned-bar {
    transform: translateY(-110%);
    transition: transform 0.3s var(--ease-out-quint);
  }
  .pinned-bar.pinned-shown {
    transform: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .pinned-bar { transition: none; }
  }
</style>
