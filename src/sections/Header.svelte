<script lang="ts">
  import { getContext } from "svelte";
  import IconGithub from "~icons/mdi/github";
  import IconMail from "~icons/mdi/email-outline";
  import IconMailFilled from "~icons/mdi/email";
  import IconCV from "~icons/tabler/file-cv";
  import IconCVFilled from "~icons/tabler/file-cv-filled";
  import IconLinkedin from "~icons/mdi/linkedin";
  import IconHome from "~icons/mdi/home-outline";
  import IconHomeFilled from "~icons/mdi/home";
  import StatusMarquee from "../modules/StatusMarquee.svelte";
  import PalettePicker from "../modules/PalettePicker.svelte";
  import MobileDock from "../modules/MobileDock.svelte";
  import { ui } from "$lib/ui.svelte";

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
      icon: IconHome,
      activeIcon: IconHomeFilled,
      name: "home",
      colorClass: "text-orange border-orange",
      getIsActive: () => homeTabActive,
      onClick: () => !isOnHomePage && navigateToHome?.(),
      getAriaLabel: () => isOnHomePage ? "home page (active)" : "home page"
    },
    {
      icon: IconCV,
      activeIcon: IconCVFilled,
      name: "resume",
      colorClass: "text-pink border-pink",
      getIsActive: () => cvTabActive,
      onClick: () => isOnCvPage ? navigateToHome?.() : navigateToCv?.(),
      getAriaLabel: () => isOnCvPage ? "home page" : "resume page"
    },
    {
      icon: IconMail,
      activeIcon: IconMailFilled,
      name: "email",
      colorClass: "text-purple border-purple",
      getIsActive: () => mailTabActive,
      onClick: () => isOnMailPage ? navigateToHome?.() : navigateToMail?.(),
      getAriaLabel: () => isOnMailPage ? "home page" : "contact page"
    },
  ];
  
  function handleProfileClick() {
    if (isOnCvPage || isOnMailPage) {
      navigateToHome?.();
    } else {
      navigateToCv?.();
    }
  }
</script>

<header class="crt w-full pt-4 md:pt-12 space-y-2 border-b-1 border-dark pb-2 bg-darkest z-30">
  <div class="flex items-start w-full space-x-2 px-4 lg:px-0 flex-row justify-between">
    <div class="flex min-w-0 flex-col self-stretch md:self-auto text-start">
      <div>
      <span class="font-bold text-[20px] text-orange">nate w. brooks</span>
      <h1 class="text-pink font-bold">software engineer</h1>
      <h1 class="text-purple font-bold">@ <a href="http://www.gopanda.dev" target="_blank" rel="noopener noreferrer">gopanda</a></h1>
      </div>
      
      <div class={`group flex text-[18px] pt-2 md:mt-0 md:gap-2 md:pt-1 ${ui.v.nav === 'tabs' ? 'gap-2' : 'mt-auto gap-3'}`}>
        {#each socialLinks as { icon: Icon, href, label, colorClass }}
          <a 
            {href} 
            target="_blank" 
            rel="noopener noreferrer"
            aria-label={label}
            class={`w-fit sm:py-1 ${colorClass}`}
            data-umami-event="social-click"
            data-umami-event-platform={label}
          >
            <Icon />
          </a>
        {/each}
      </div>
      <nav aria-label="Main navigation" class={ui.v.nav === 'tabs' ? 'mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 md:mt-3 md:pt-0' : 'mt-3 hidden flex-wrap items-center gap-x-4 gap-y-1 md:flex'}>
        {#each navTabs as { icon: Icon, activeIcon: ActiveIcon, name, colorClass, getIsActive, onClick, getAriaLabel }}
          <button
            onclick={onClick}
            aria-label={getAriaLabel()}
            aria-current={getIsActive() ? 'page' : undefined}
            data-umami-event="nav-click"
            data-umami-event-tab={name}
            class={`flex items-center gap-1 md:py-1 text-sm transition-colors ${colorClass}`}
          >
            {#if getIsActive()}
              <ActiveIcon class={ui.v.nav === 'tabs' ? 'h-6 w-6 md:h-4 md:w-4' : 'h-4 w-4'} />
            {:else}
              <Icon class={ui.v.nav === 'tabs' ? 'h-6 w-6 md:h-4 md:w-4' : 'h-4 w-4'} />
            {/if}
            <span class:underline={getIsActive()} class="hidden underline-offset-4 md:inline">{name}</span>
          </button>
        {/each}
      </nav>
      <div class="mt-3 hidden md:block">
        <PalettePicker />
      </div>
    </div>

    <div class="group flex shrink-0 justify-end">


      <button
        onclick={handleProfileClick}
        data-umami-event="profile-pic-click"
        class="relative h-full z-10 cursor-pointer"
      >
        <img
          src="images/optimized/nate-avatar.webp"
          class="block w-[110px] h-[124px] md:w-[125px] md:h-[140px] object-cover object-top select-none rounded-sm"
          draggable="false"
          alt="profile pic"
          width="125"
          height="140"
          loading="eager"
          decoding="async"
          fetchpriority="high"
        />
      </button>
    </div>
  </div>

  <div class="pt-2">
    <StatusMarquee />
  </div>
</header>

{#if ui.v.nav === 'dock'}
  <MobileDock tabs={navTabs} />
{/if}
