# Interaction performance repair — 2026-10-22

Release: 20261021T222012Z-interaction-smoothing
Previous: 20261021T214500Z-footer-reference

## Confirmed causes

- Showcase pointer moves scrubbed twenty separate card timelines, originally with roughly 6,400 keyframes. Release inertia forced the old autoplay direction and could visibly stall/reverse.
- Forty-two duplicated ribbon logos continued running two decorative animations apiece while outside the ribbon viewport. Rendering traces found 84 unnecessary decorative animations competing with interaction. Visibility of the whole wrapper did not describe visibility of each logo.
- Mobile footer animated grid row height for 500ms using an accelerating ease. This repeatedly recalculated page layout and browser scroll clamping as a menu collapsed at the document bottom.

## Implementation

Manual showcase interaction moves one parent transform, coalesced per animation frame. Card timelines stay frozen during drag and synchronize once after a single compositor inertia animation. Inertia joins autoplay in the swipe direction; a brief additive bridge settles focus treatment. Sparse keyframes cover the focal band and wrap seam. Moving card links disable speculative prefetch during interaction. Mobile card width changes from 74vw to 66vw (289px to 257px at a 390px viewport).

Ribbon decorative float/shadow animations only run for logos intersecting the ribbon plus a 60px horizontal buffer. Existing ordering, autoplay, manual drag and keyboard controls remain functional.

Footer applies the new layout once, then FLIP transforms compensate element displacement and bottom scroll clamping. Panel reveal/clipping and the closing ghost last 260ms. Repeated toggles cancel and clean previous effects; reduced motion changes are immediate. Native buttons, aria-expanded, aria-controls and hidden panel behavior remain intact.

## Verification

Production build and targeted ESLint passed. All 29 existing project tests passed. Chromium checks passed mobile/desktop dragging, autoplay resume, wrap spacing, synchronized phases, logo dragging both directions, keyboard navigation, vertical touch scrolling, decoded images and reduced motion. Footer checks passed at widths 320, 390, 800, 1024, 1440 and 1920 without horizontal overflow, browser errors or asset failures; repeated toggles clean temporary panels.

A like-for-like Chromium 4x CPU-throttled benchmark with decoded images and passive frame timestamps recorded 19 of 87 frames above 34ms before, and 7 of 97 after. Individual card clocks advanced 3210.7ms during the previous drag and 0ms during the new parent-layer drag. Footer opening layout count fell from 19 to 3 (37.442ms to 14.337ms total layout); closing fell from 16 to 3 (33.726ms to 5.657ms). These are controlled stress measurements, not a guarantee for every physical device. Initial event processing still involves layout; the transition no longer lays out every animation frame.

Raw evidence: interaction-performance-20261022.json. Browser automation scripts and screenshots retained on the server under /tmp/novatech-interaction-*.
