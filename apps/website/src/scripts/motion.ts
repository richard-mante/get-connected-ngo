import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const header = document.querySelector<HTMLElement>("[data-header]");
const menu = document.querySelector<HTMLButtonElement>("[data-menu]");
const nav = document.querySelector<HTMLElement>("[data-nav]");

function closeMenu() {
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
    closeMenu();
    return;
  }
  if (event.key === "Tab" && menu?.getAttribute("aria-expanded") === "true") {
    const links = Array.from(nav?.querySelectorAll<HTMLAnchorElement>("a") ?? []);
    const first = links[0] ?? menu;
    const last = links[links.length - 1] ?? menu;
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
  if (window.innerWidth > 760) {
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

  const statement = document.querySelector<HTMLElement>(".gc-animated-statement");
  const title = statement?.querySelector<HTMLElement>("[data-animated-words]");
  if (statement && title) {
    const lines = Array.from(title.querySelectorAll<HTMLElement>(".gc-animated-line"));
    const photos = [
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=240&h=240&q=80",
      "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=240&h=240&q=80",
    ];
    let photoIndex = 0;
    let order = 0;
    lines.forEach((line) => {
      const words = (line.dataset.words ?? "").split(" ").filter(Boolean);
      line.replaceChildren();
      words.forEach((word, index) => {
        if (index) line.append(document.createTextNode(" "));
        const wordNode = document.createElement("span");
        wordNode.className = "gc-statement-word";
        for (const character of word) {
          const letter = document.createElement("span");
          letter.className = "gc-statement-letter";
          letter.setAttribute("aria-hidden", "true");
          letter.textContent = character;
          letter.style.setProperty("--letter-order", String(order++));
          wordNode.append(letter);
        }
        line.append(wordNode);
        if ((word === "BELIEF" || word === "CONNECTION" || word === "CHANGE" || word === "STORY") && photoIndex < photos.length) {
          const pill = document.createElement("span");
          pill.className = "gc-statement-photo-pill";
          pill.setAttribute("aria-hidden", "true");
          const image = document.createElement("img");
          image.src = photos[photoIndex++];
          image.alt = "";
          pill.append(image);
          line.append(pill);
        }
      });
    });

    statement.classList.add("gc-motion-ready");
    ScrollTrigger.create({
      trigger: statement,
      start: "top 75%",
      once: true,
      onEnter: () => {
        statement.classList.add("is-visible");
        const letters = statement.querySelectorAll(".gc-statement-letter");
        if (letters.length) {
          gsap.fromTo(letters,
            { yPercent: 30, rotate: 2 },
            { yPercent: 0, rotate: 0, stagger: 0.012, duration: 0.65, ease: "power3.out", clearProps: "transform" }
          );
        }
        const photoPills = statement.querySelectorAll(".gc-statement-photo-pill");
        if (photoPills.length) {
          gsap.fromTo(photoPills,
            { scale: 0.85, rotate: -8 },
            { scale: 1, rotate: 0, stagger: 0.1, duration: 0.7, ease: "back.out(1.5)", clearProps: "transform" }
          );
        }
      },
    });
  }

  gsap.utils.toArray<HTMLElement>(".reveal:not(.origin-program-card):not(.gc-statement-title)").forEach((element) => {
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
