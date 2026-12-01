import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const header = document.querySelector<HTMLElement>("[data-header]");
const menu = document.querySelector<HTMLButtonElement>("[data-menu]");
const nav = document.querySelector<HTMLElement>("[data-nav]");

function closeMenu() {
  menu?.setAttribute("aria-expanded", "false");
  menu?.setAttribute("aria-label", "Open menu");
  nav?.classList.remove("open");
  document.body.classList.remove("menu-open");
}

menu?.addEventListener("click", () => {
  const isOpen = menu.getAttribute("aria-expanded") === "true";
  menu.setAttribute("aria-expanded", String(!isOpen));
  menu.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
  nav?.classList.toggle("open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

nav?.querySelectorAll<HTMLAnchorElement>("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

const updateHeader = () => header?.classList.toggle("scrolled", window.scrollY > 20);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

if (!reducedMotion) {
  const lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    syncTouch: false,
    anchors: { offset: -80 },
  });

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Origin-inspired hero sequence: centered type, direct CTA, then the large image.
  const hero = gsap.timeline({ defaults: { ease: "power3.out" } });
  hero
    .from(".origin-hero .origin-eyebrow", { y: 14, opacity: 0, duration: 0.45 })
    .from("[data-hero]", { y: 36, opacity: 0, duration: 0.8 }, "-=0.2")
    .from(".origin-hero-sub", { y: 16, opacity: 0, duration: 0.55 }, "-=0.4")
    .from(".origin-hero-actions > *", { y: 12, opacity: 0, stagger: 0.1, duration: 0.4 }, "-=0.25")
    .from(".origin-hero-media", { y: 24, opacity: 0, duration: 0.8 }, "-=0.45");

  // Each section enters once; grouped cards arrive with a gentle stagger.
  gsap.utils.toArray<HTMLElement>(".reveal:not(.work-card)").forEach((element) => {
    gsap.from(element, {
      y: 28,
      opacity: 0,
      duration: 0.75,
      ease: "power2.out",
      scrollTrigger: {
        trigger: element,
        start: "top 88%",
        once: true,
      },
    });
  });

  gsap.from(".work-card", {
    y: 38,
    opacity: 0,
    stagger: 0.16,
    duration: 0.8,
    ease: "power2.out",
    scrollTrigger: {
      trigger: ".work-grid",
      start: "top 82%",
      once: true,
    },
  });

  // A restrained image drift adds depth without locking or hijacking scroll.
  gsap.to(".origin-hero-media img", {
    yPercent: 7,
    ease: "none",
    scrollTrigger: {
      trigger: ".origin-hero",
      start: "top top",
      end: "bottom top",
      scrub: 0.7,
    },
  });

  gsap.utils.toArray<HTMLElement>(".origin-feature-image img, .origin-program-image img, .work-image img, .stories-photo img").forEach((image) => {
    gsap.from(image, {
      clipPath: "inset(7% 4% 0 4%)",
      duration: 1.1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: image,
        start: "top 90%",
        once: true,
      },
    });
  });

  // A slow, small float gives the hero's note a little life without competing with the headline.
  if (document.querySelector(".float-note")) {
    gsap.to(".float-note", {
      y: -7,
      duration: 3.2,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });
  }

  // Mobile navigation links arrive quickly as the overlay opens.
  const navLinks = nav?.querySelectorAll<HTMLAnchorElement>("a");
  menu?.addEventListener("click", () => {
    if (menu.getAttribute("aria-expanded") === "true" && navLinks?.length) {
      gsap.fromTo(
        navLinks,
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.07, duration: 0.35, ease: "power2.out", clearProps: "all" },
      );
    }
  });

  // Keep ScrollTrigger in sync after responsive layout changes.
  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
}
