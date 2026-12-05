# Homepage leadership and specialist team

Implemented locally on 2026-12-04. No production deployment.

## Review links and files

- Homepage: `http://127.0.0.1:4182/#home-team-title`.
- All nine people remain at `/about#about-team-title`.
- Desktop/mobile captures: `screenshots/team-leadership-1440.png`, `screenshots/team-leadership-768.png`, `screenshots/team-leadership-360.png`.
- Boundary captures with the previous section: `screenshots/team-junction-1440.png`, `screenshots/team-junction-768.png`, `screenshots/team-junction-360.png`.
- Server-rendered leadership and self-contained curves: `components/HomeTeamScroll.tsx`.
- Native scroll-snap interaction: `components/TeamSpecialists.tsx`.
- Scoped typography/layout: `components/HomeTeamScroll.module.css`.
- Shared updated founder roles: `lib/team.ts`.
- Repeatable acceptance checks: `node scripts/team-leadership-qa.cjs http://127.0.0.1:4182`. Playwright and its test assertions must be available from project or user Node modules; no dependency was added to the application.

## Result

The existing homepage position is preserved, between the web-design introduction and FAQ. A plain navy section with mint accents replaces the animated photo mosaic. The top/bottom white-to-navy curves occupy their own boxes, use no gradients and have no layers extending into neighbouring sections.

Yaser Faqiri and Ali Ahmad Bakhtyari have equal 450 × 506px frames at 1440px, with larger names and the owner-confirmed role «مدیرعامل و هم‌بنیان‌گذار». Their shared roles and portrait alt text also update the About page and Organization employee data. No biography or profile destination was invented. All supplied image files are unchanged.

The seven specialists follow directly below a thin divider. Portraits are about 221px wide on desktop and 158px at 360px; founder frames are about twice their width. Five specialists are visible at 1440px, four at 1024px/768px, two at 390px/360px. Mobile founders stack vertically to preserve the portrait hierarchy. The specialist row supports native swipe, restrained arrow buttons, Tab focus, left/right arrows, Home and End. It has no autoplay or repeating animation and respects reduced motion.

## Actual validation

- Production build passed, including TypeScript and 86 generated static pages.
- Lint passed with no errors and the existing `SiteDocument.tsx:80` no-head-element warning.
- Existing Phase 3 SEO tests: 18 passed.
- Real Chromium checks passed at 1440, 1024, 768, 390 and 360px: equal founder frames, greater-than-1.9 portrait-width ratio, expected visible specialist count, no page overflow, no section overlap, no gradients/animations and no section-height change while images load.
- Arrow buttons, disabled boundary states, RTL keyboard navigation, stationary idle state and reduced-motion behaviour passed.
- An actual touch gesture through Chromium's input protocol moved the mobile specialist row.
- All nine About cards remain; English/Pashto Organization employee names and roles match the shared source.
- No browser page errors were observed.
- Captured desktop/mobile layouts and the boundary with the preceding section were visually reviewed in the parent session.
- Independent design evaluation was attempted, but the child evaluator had no browser/filesystem/image access. No independent aesthetic approval is claimed.

## Performance evidence and limits

The previous section rendered 135 repeated image elements; the new section renders nine. Measured section HTML decreased from 63,908 to 16,871 bytes, and the local homepage HTML response decreased from 522,782 to 401,089 bytes. The native slider uses no carousel library, timers or autoplay; only its controls require client interaction. Responsive Next Image sizes and lazy loading are retained, with aspect-ratio frames reserving space.

These are local payload/layout measurements, not a Lighthouse score or field Core Web Vitals result. No field score or production speed guarantee is asserted.

## Scope preservation

A SHA-256 comparison of the 121 pre-existing changed/protected files found changes only in `HomeTeamScroll.tsx`, `HomeTeamScroll.module.css` and `lib/team.ts`, all within this request. The new client component, QA script, review note and team screenshots are additions. Other homepage sections, About layout, portraits and unrelated dirty work were retained.
