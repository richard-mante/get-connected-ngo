# Motion Guidelines

## Design reference

Use [Origin](https://exploreorigin.com/) as the primary inspiration for the public website's pacing, visual hierarchy, image-led sections, and polished interactions. Adapt its presentation to Get Connected's community-focused content; do not copy its brand, copy, or proprietary assets.

## Principles
- Motion supports the organization's story and should never distract from content.
- Prefer short reveals, subtle scroll-linked movement, and restrained transitions.
- Avoid scroll hijacking, long pinned sequences, and constant parallax.
- Keep navigation and calls to action immediately usable.
- Content must remain visible and understandable when JavaScript or animation is unavailable.

## Implemented motion
- GSAP and ScrollTrigger manage hero entrance, one-time section reveals, staggered work cards, image scale-in, and statement entrance.
- Lenis provides smooth wheel scrolling and anchor offsets; it is synchronized with ScrollTrigger through the GSAP ticker.
- The hero image uses subtle scroll-linked vertical drift.
- Header responds to scrolling; mobile navigation supports open/close, link selection, and Escape.
- The motion module checks `prefers-reduced-motion` and skips smooth scrolling and entrance animation when requested. CSS also reduces transition and animation durations.

## Implementation and accessibility
- Prefer transform and opacity animation to reduce layout work.
- Do not delay access to navigation, forms, or primary actions.
- Test on touch devices and lower-powered phones.
- Respect reduced-motion preferences and preserve a useful static layout.
- Test keyboard navigation, including the mobile menu's Escape behavior.

## Content
Replace temporary stock photography with Get Connected's approved images. Do not invent impact metrics, testimonials, beneficiary stories, or program details.
