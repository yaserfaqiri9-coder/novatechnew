# Product demo and province selection — 22 October 2026

The ten shared software product pages now have one combined map/demo section. The separate coverage section was removed. Existing product-demo, product-pricing and Mashal demo anchors remain available.

- The map and province selector share one controlled selection. The selector is associated with the adjacent LeadForm through the native form attribute, so FormData includes its province value.
- No province is assumed. Hover/focus previews a province; click, touch or Enter/Space commits the selection. Arrow keys move focus without overwriting the chosen province.
- Missing province prevents submission and focuses the selector. A successful mocked delivery clears both the form and map selection; failed/manual delivery retains the user's fields through the existing LeadForm behavior.
- Province travels through shared validation, the contact API's existing webhook payload, browser WhatsApp links, server WhatsApp text and existing template detail variables. Existing forms without a province control remain compatible.
- The desktop map is approximately 668px wide at 1440px viewport (previously capped at 450px). Mobile uses the available width, with zoom from 1x to 3x, a scrollable map frame, clearer boundaries and a distinct selected outline. Province dropdown remains an alternative for tiny regions.

Validation: 32 tests passed, TypeScript, targeted ESLint and production build passed. Headless Chromium verified mocked submissions on all ten routes, missing-province focus, click/hover/keyboard behavior, successful reset, WhatsApp province text, five widths (320/390/768/1024/1440), full-map restoration, 3x zoom and iPhone touch selection. No horizontal page overflow or runtime errors. Screenshots and browser-report.json accompany this note. External delivery was intercepted; no real lead was sent. No production deployment performed.

Local preview: http://localhost:3002/portfolio/logistics-management-system#product-demo
