import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const header = document.querySelector<HTMLElement>("[data-header]");
const menu = document.querySelector<HTMLButtonElement>("[data-menu]");
const nav = document.querySelector<HTMLElement>("[data-nav]");
const dropdownGroups = Array.from(document.querySelectorAll<HTMLElement>("[data-nav-group]"));
dropdownGroups.forEach((group) => {
  group.querySelectorAll<HTMLAnchorElement>("[data-dropdown-menu] a").forEach((link) => {
    const target = new URL(link.href);
    if (target.pathname === window.location.pathname && target.hash && target.hash === window.location.hash) {
      link.setAttribute("aria-current", "location");
    }
  });
});

function closeDropdowns(except?: HTMLElement) {
  dropdownGroups.forEach((group) => {
    if (group === except) return;
    group.classList.remove("is-open");
    group.querySelector<HTMLButtonElement>("[data-dropdown-toggle]")?.setAttribute("aria-expanded", "false");
  });
}
dropdownGroups.forEach((group) => {
  const toggle = group.querySelector<HTMLButtonElement>("[data-dropdown-toggle]");
  toggle?.addEventListener("click", (event) => {
    event.preventDefault();
    const open = toggle.getAttribute("aria-expanded") !== "true";
    closeDropdowns(group);
    group.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  });
  group.querySelectorAll<HTMLAnchorElement>("[data-dropdown-menu] a").forEach((link) => {
    link.addEventListener("click", () => closeDropdowns());
  });
});
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element) || !event.target.closest("[data-nav-group]")) closeDropdowns();
});


function closeMenu() {
  closeDropdowns();
  const wasOpen = menu?.getAttribute("aria-expanded") === "true";
  menu?.setAttribute("aria-expanded", "false");
  menu?.setAttribute("aria-label", "Open menu");
  nav?.classList.remove("open");
  document.body.classList.remove("menu-open");
  document.documentElement.classList.remove("menu-open");
  if (wasOpen) menu?.focus();
}

menu?.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  if (!open) {
    closeMenu();
    return;
  }
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", "Close menu");
  nav?.classList.add("open");
  document.body.classList.add("menu-open");
  document.documentElement.classList.add("menu-open");
  const links = nav?.querySelectorAll<HTMLAnchorElement>("a");
  links?.[0]?.focus();
  if (!reducedMotion && links?.length) {
    gsap.fromTo(links, { autoAlpha: 0, y: 18 }, {
      autoAlpha: 1,
      y: 0,
      duration: 0.4,
      stagger: 0.045,
      ease: "power2.out",
      clearProps: "transform,opacity,visibility",
    });
  }
});
nav?.querySelectorAll<HTMLAnchorElement>("a").forEach((link) => link.addEventListener("click", () => {
  menu?.setAttribute("aria-expanded", "false");
  menu?.setAttribute("aria-label", "Open menu");
  nav?.classList.remove("open");
  document.body.classList.remove("menu-open");
  document.documentElement.classList.remove("menu-open");
}));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    const openGroup = dropdownGroups.find((group) => group.classList.contains("is-open"));
    if (openGroup) {
      closeDropdowns();
      openGroup.querySelector<HTMLButtonElement>("[data-dropdown-toggle]")?.focus();
      return;
    }
    closeMenu();
    return;
  }
  if (event.key === "Tab" && menu?.getAttribute("aria-expanded") === "true") {
    const controls = Array.from(nav?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? [])
      .filter((element) => element.getAttribute("aria-hidden") !== "true" && !element.hasAttribute("hidden") && element.getClientRects().length > 0);
    const first = controls[0] ?? menu;
    const last = controls[controls.length - 1] ?? menu;
    if (document.activeElement === menu && event.shiftKey) {
      event.preventDefault();
      last.focus();
    } else if (document.activeElement === menu && !event.shiftKey) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      menu.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      menu.focus();
    }
  }
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 1200) {
    menu?.setAttribute("aria-expanded", "false");
    menu?.setAttribute("aria-label", "Open menu");
    nav?.classList.remove("open");
    document.body.classList.remove("menu-open");
    document.documentElement.classList.remove("menu-open");
  }
});

const updateHeader = () => header?.classList.toggle("scrolled", window.scrollY > 24);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

function splitLetters(element: HTMLElement) {
  if (element.dataset.splitReady === "true") return;
  const accessibleText = element.getAttribute("aria-label") ?? element.textContent?.replace(/\s+/g, " ").trim() ?? "";
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text);

  textNodes.forEach((node) => {
    const fragment = document.createDocumentFragment();
    for (const character of node.textContent ?? "") {
      const span = document.createElement("span");
      span.className = "gc-letter";
      span.setAttribute("aria-hidden", "true");
      span.textContent = character === " " ? "\u00a0" : character;
      fragment.append(span);
    }
    node.replaceWith(fragment);
  });
  element.setAttribute("aria-label", accessibleText);
  element.dataset.splitReady = "true";
}

if (!reducedMotion) {
  document.querySelectorAll<HTMLElement>("[data-letter-reveal]").forEach(splitLetters);

  const lenis = new Lenis({ lerp: 0.08, smoothWheel: true, syncTouch: false, anchors: { offset: -76 } });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  const hero = document.querySelector<HTMLElement>(".gc-hero");
  if (hero) {
    const heroTitle = hero.querySelector<HTMLElement>("h1");
    // The headline is visible in CSS from the first paint. Motion only adds a
    // small entrance; it is never responsible for revealing essential content.
    if (heroTitle) {
      gsap.from(heroTitle.querySelectorAll(".gc-letter"), {
        yPercent: 28,
        rotate: 2,
        stagger: 0.018,
        duration: 0.7,
        ease: "power3.out",
        clearProps: "transform",
      });
    }
    const heroCopy = hero.querySelectorAll(".origin-eyebrow, .origin-hero-sub, .origin-hero-actions");
    if (heroCopy.length) {
      gsap.from(heroCopy, {
        y: 16,
        stagger: 0.12,
        duration: 0.65,
        ease: "power2.out",
        clearProps: "transform",
      });
    }
    const heroImage = hero.querySelector(".gc-hero-media img");
    if (heroImage) {
      gsap.fromTo(heroImage, { scale: 1.08 }, { scale: 1, duration: 1.4, ease: "power2.out" });
      if (window.matchMedia("(min-width: 761px)").matches) {
        gsap.fromTo(heroImage, { yPercent: -3 }, {
          yPercent: 3,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 },
        });
      }
    }
  }

  gsap.utils.toArray<HTMLElement>(".reveal:not(.origin-program-card)").forEach((element) => {
    gsap.fromTo(element, { autoAlpha: 0, y: 30 }, {
      autoAlpha: 1,
      y: 0,
      duration: 0.75,
      ease: "power2.out",
      clearProps: "transform,opacity,visibility",
      scrollTrigger: { trigger: element, start: "top 88%", once: true },
    });
  });

  gsap.utils.toArray<HTMLElement>(".origin-program-cards").forEach((group) => {
    const cards = group.querySelectorAll<HTMLElement>(".origin-program-card");
    if (cards.length) {
      gsap.fromTo(cards, { autoAlpha: 0, y: 34 }, {
        autoAlpha: 1,
        y: 0,
        duration: 0.75,
        stagger: 0.14,
        ease: "power2.out",
        clearProps: "transform,opacity,visibility",
        scrollTrigger: { trigger: group, start: "top 82%", once: true },
      });
    }
  });

  if (window.matchMedia("(min-width: 761px)").matches) {
    gsap.utils.toArray<HTMLElement>(".origin-feature-row").forEach((row) => {
      const image = row.querySelector<HTMLElement>(".origin-feature-image img");
      if (image) {
        gsap.fromTo(image, { yPercent: -5, scale: 1.1 }, {
          yPercent: 5,
          scale: 1.1,
          ease: "none",
          scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: 0.6 },
        });
      }
    });
  }
}


/**
 * Pinned horizontal programme gallery.
 * Wait for Astro's DOM, fonts and image layout to settle before measuring.
 * If measurements are unavailable, the track remains naturally scrollable.
 */
function initialiseHorizontalGallery() {
  const section = document.querySelector<HTMLElement>("[data-horizontal-gallery]");
  const viewport = section?.querySelector<HTMLElement>("[data-horizontal-viewport]");
  const track = section?.querySelector<HTMLElement>("[data-horizontal-track]");
  if (!section || !viewport || !track || reducedMotion) return;

  let context: gsap.Context | undefined;
  let resizeObserver: ResizeObserver | undefined;
  let frame = 0;
  let cancelled = false;

  const build = () => {
    if (cancelled || !section.isConnected || !viewport.isConnected || !track.isConnected) return;
    context?.revert();
    context = undefined;
    section.classList.remove("gc-horizontal-enhanced");
    if (window.innerWidth < 761) return;
    const viewportWidth = viewport.getBoundingClientRect().width;
    const trackWidth = track.scrollWidth;
    const distance = Math.ceil(trackWidth - viewportWidth);
    if (!Number.isFinite(distance) || viewportWidth < 1 || distance < 24) return;

    context = gsap.context(() => {
      gsap.to(track, {
        x: () => -Math.ceil(track.scrollWidth - viewport.getBoundingClientRect().width),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          pin: section,
          start: "top top",
          end: () => "+=" + Math.ceil(track.scrollWidth - viewport.getBoundingClientRect().width),
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          pinSpacing: true,
        },
      });
    }, section);
    section.classList.add("gc-horizontal-enhanced");
    ScrollTrigger.refresh();
  };

  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(build);
    });
  };

  const ready = async () => {
    try {
      if (document.fonts?.ready) await document.fonts.ready;
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      if (cancelled) return;
      build();
      if ("ResizeObserver" in window) {
        resizeObserver = new ResizeObserver(schedule);
        resizeObserver.observe(viewport);
        resizeObserver.observe(track);
      }
      track.querySelectorAll("img").forEach((image) => {
        if (!image.complete) image.addEventListener("load", schedule, { once: true });
      });
    } catch {
      // Keep the native horizontal overflow as a safe fallback.
    }
  };

  void ready();
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("load", schedule, { once: true });
  window.addEventListener("pagehide", () => {
    cancelled = true;
    cancelAnimationFrame(frame);
    resizeObserver?.disconnect();
    context?.revert();
    section.classList.remove("gc-horizontal-enhanced");
  }, { once: true });
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialiseHorizontalGallery, { once: true });
} else {
  initialiseHorizontalGallery();
}

