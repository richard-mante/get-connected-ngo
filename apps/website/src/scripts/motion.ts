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

nav?.querySelectorAll<HTMLAnchorElement>("a").forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(); });

const updateHeader = () => header?.classList.toggle("scrolled", window.scrollY > 28);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

const splitLetters = (element: HTMLElement) => {
  if (element.dataset.splitReady === "true") return;
  const label = element.textContent?.replace(/\s+/g, " ").trim() ?? "";
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  nodes.forEach((node) => {
    const text = node.textContent ?? "";
    const fragment = document.createDocumentFragment();
    for (const character of text) {
      const span = document.createElement("span");
      span.className = "gc-letter";
      span.setAttribute("aria-hidden", "true");
      span.textContent = character === " " ? "\u00a0" : character;
      fragment.append(span);
    }
    node.replaceWith(fragment);
  });
  element.setAttribute("aria-label", label);
  element.dataset.splitReady = "true";
};

if (!reducedMotion) {
  document.querySelectorAll<HTMLElement>("[data-letter-reveal]").forEach(splitLetters);

  const lenis = new Lenis({
    lerp: 0.075,
    smoothWheel: true,
    syncTouch: false,
    anchors: { offset: -78 },
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  const hero = gsap.timeline({ defaults: { ease: "power3.out" } });
  hero
    .from(".gc-hero .origin-eyebrow", { y: 12, opacity: 0, duration: 0.55 })
    .from(".gc-hero h1 .gc-letter", { yPercent: 115, rotate: 5, opacity: 0, stagger: 0.035, duration: 0.82, ease: "power3.out" }, "-=0.15")
    .from(".origin-hero-sub", { y: 18, opacity: 0, duration: 0.55 }, "-=0.35")
    .from(".gc-hero-actions > *", { y: 12, opacity: 0, stagger: 0.1, duration: 0.45 }, "-=0.25")
    .from(".origin-hero-bottom", { y: 12, opacity: 0, duration: 0.5 }, "-=0.2")
    .from(".gc-hero-media img", { scale: 1.12, duration: 2.1, ease: "power2.out" }, 0);

  gsap.to(".gc-hero-media img", {
    yPercent: 9,
    filter: "blur(5px)",
    ease: "none",
    scrollTrigger: { trigger: ".gc-hero", start: "top top", end: "bottom top", scrub: 0.8 },
  });
  gsap.to(".gc-hero-melt", {
    height: "100%",
    opacity: 1,
    ease: "none",
    scrollTrigger: { trigger: ".gc-hero", start: "top top", end: "bottom top", scrub: 0.8 },
  });

  const statement = document.querySelector<HTMLElement>(".gc-statement-title");
  if (statement) {
    gsap.from(statement.querySelectorAll(".gc-letter"), {
      yPercent: 65,
      rotate: 3,
      opacity: 0,
      stagger: 0.022,
      duration: 0.75,
      ease: "power3.out",
      scrollTrigger: { trigger: statement, start: "top 78%", once: true },
    });
  }

  gsap.utils.toArray<HTMLElement>(".reveal:not([data-letter-reveal]):not(.origin-story-item)").forEach((element) => {
    gsap.from(element, {
      y: 30,
      opacity: 0,
      duration: 0.85,
      ease: "power2.out",
      scrollTrigger: { trigger: element, start: "top 88%", once: true },
    });
  });

  gsap.from(".origin-suite-grid article", {
    y: 28,
    opacity: 0,
    stagger: 0.12,
    duration: 0.75,
    ease: "power2.out",
    scrollTrigger: { trigger: ".origin-suite-grid", start: "top 82%", once: true },
  });

  gsap.utils.toArray<HTMLElement>(".origin-feature-image img, .origin-program-image img").forEach((image) => {
    gsap.from(image, {
      clipPath: "inset(100% 0 0 0)",
      scale: 1.12,
      duration: 1.25,
      ease: "power3.out",
      scrollTrigger: { trigger: image, start: "top 88%", once: true },
    });
  });

  gsap.utils.toArray<HTMLElement>(".origin-story-item").forEach((item, index) => {
    gsap.from(item, {
      y: 24,
      opacity: 0,
      duration: 0.7,
      delay: index * 0.035,
      ease: "power2.out",
      scrollTrigger: { trigger: item, start: "top 90%", once: true },
    });
  });

  const navLinks = nav?.querySelectorAll<HTMLAnchorElement>("a");
  menu?.addEventListener("click", () => {
    if (menu.getAttribute("aria-expanded") === "true" && navLinks?.length) {
      gsap.fromTo(navLinks, { y: 14, opacity: 0 }, {
        y: 0, opacity: 1, stagger: 0.06, duration: 0.32, ease: "power2.out", clearProps: "all",
      });
    }
  });

  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
}
