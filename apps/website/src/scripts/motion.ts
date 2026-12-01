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

  const animatedStatement = document.querySelector<HTMLElement>(".gc-animated-statement");
  const animatedTitle = animatedStatement?.querySelector<HTMLElement>("[data-animated-words]");
  if (animatedStatement && animatedTitle) {
    const lines = Array.from(animatedTitle.querySelectorAll<HTMLElement>(".gc-animated-line"));
    const inlinePhotos = [
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=240&h=240&q=80",
      "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=240&h=240&q=80",
    ];
    let photoIndex = 0;
    let letterIndex = 0;
    lines.forEach((line) => {
      const words = (line.dataset.words ?? "").split(" ").filter(Boolean);
      line.replaceChildren();
      words.forEach((word, wordIndex) => {
        if (wordIndex) line.append(document.createTextNode(" "));
        const wordElement = document.createElement("span");
        wordElement.className = "gc-statement-word";
        for (const character of word) {
          const letter = document.createElement("span");
          letter.className = "gc-statement-letter";
          letter.setAttribute("aria-hidden", "true");
          letter.textContent = character;
          letter.style.setProperty("--letter-order", String(letterIndex++));
          wordElement.append(letter);
        }
        line.append(wordElement);
        if ((word === "BELIEF" || word === "CHANGE") && photoIndex < inlinePhotos.length) {
          const pill = document.createElement("span");
          pill.className = "gc-statement-photo-pill";
          pill.setAttribute("aria-hidden", "true");
          const image = document.createElement("img");
          image.src = inlinePhotos[photoIndex++];
          image.alt = "";
          pill.append(image);
          line.append(pill);
        }
      });
    });
    animatedTitle.setAttribute("aria-label", "Someone's belief can change everything");
    animatedStatement.classList.add("gc-motion-ready");
    if (reducedMotion) {
      animatedStatement.classList.add("is-visible");
    } else {
      ScrollTrigger.create({
        trigger: animatedStatement,
        start: "top 72%",
        once: true,
        onEnter: () => {
          animatedStatement.classList.add("is-visible");
          gsap.fromTo(animatedStatement.querySelectorAll(".gc-statement-letter"),
            { yPercent: 70, rotate: 4, opacity: 0, filter: "blur(8px)" },
            { yPercent: 0, rotate: 0, opacity: 1, filter: "blur(0px)", stagger: 0.018, duration: 0.72, ease: "power3.out" }
          );
          gsap.fromTo(animatedStatement.querySelectorAll(".gc-statement-photo-pill"),
            { scale: 0, opacity: 0, rotate: -14 },
            { scale: 1, opacity: 1, rotate: 0, stagger: 0.12, duration: 0.8, ease: "back.out(1.7)", delay: 0.25 }
          );
          gsap.fromTo(animatedStatement.querySelector(".gc-animated-label"),
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.65, ease: "power2.out" }
          );
          gsap.fromTo(animatedStatement.querySelector(".gc-animated-emblem"),
            { scale: 0.6, opacity: 0, rotate: -12 },
            { scale: 1, opacity: 1, rotate: 0, duration: 0.8, ease: "power3.out", delay: 0.35 }
          );
        },
      });
      gsap.to(animatedStatement.querySelectorAll(".gc-statement-photo-pill img"), {
        scale: 1,
        duration: 1.3,
        ease: "power2.out",
        scrollTrigger: { trigger: animatedStatement, start: "top 72%", once: true },
      });
    }
  }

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
