# Public Website Design & Motion

## Primary reference
Use [Origin](https://exploreorigin.com/) as the close design reference for Get Connected's public website. Match its page rhythm, navigation treatment, centered hero, product-suite/feature panel, large statement, alternating image-and-copy sections, category cards, story/testimonial area, and strong closing call to action. Adapt content and brand identity for Get Connected; do not copy Origin's logo, copy, or proprietary assets.

## Visual system
- Use a clean white canvas with dark near-black typography, blue accent color, soft neutral feature panels, and large high-quality photography.
- Keep the navigation compact with clear dropdown groups and a prominent pill CTA.
- Use large display headings, generous whitespace, aligned content widths, rounded image frames, and restrained card borders.
- Inner pages should share the same navigation, typography, buttons, content width, and footer language.
- Pull stories and events from published CMS content. Do not invent testimonials, impact numbers, beneficiary stories, or programme outcomes.

## Motion principles
- Motion supports the story and should never distract from content.
- Use quick hero entrance, staggered section reveals, image clip/scale reveals, and subtle hover feedback.
- Avoid scroll hijacking, long pinned sequences, and constant parallax.
- Keep navigation, forms, and primary actions immediately usable.
- Respect `prefers-reduced-motion`; keep content visible without JavaScript.

## Implementation
- GSAP and ScrollTrigger manage entrance and scroll-linked reveals.
- Lenis provides smooth scrolling and synchronizes with ScrollTrigger through the GSAP ticker.
- Prefer transform and opacity animation to reduce layout work.
- Test touch behaviour, keyboard navigation, and reduced-motion on lower-powered phones.
