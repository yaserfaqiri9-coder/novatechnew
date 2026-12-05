# Client appreciation documents — review handoff

Implemented locally on 2026-12-04. No production deployment, indexing submission, ranking claim, or Google Rich Results Test was performed.

## Review

- Homepage: after successful launches. About stays in its existing earlier position, as the owner requested.
- Collection: `/client-appreciations`.
- Standalone documents: `/client-appreciations/almas-sharq` and `/client-appreciations/afghan-ariana`.
- Existing project evidence: `/portfolio/mirwais-yaqoobi#client-appreciation` and `/portfolio/arg-company#client-appreciation`. These retain their existing canonical project URLs, avoiding duplicate document pages.
- Screenshots: `screenshots/client-appreciations-desktop.png`, `screenshots/client-appreciations-mobile.png`, and `screenshots/client-appreciations-collection-mobile.png`.
- Local production preview: `npm.cmd run start -- --hostname 127.0.0.1 --port 4182` after building.

Following the owner's latest visual direction, the homepage directly reuses `HomePortfolioShowcase.module.css` for the navy portfolio band/header, `HeroWave` with the same legacy palette and top/bottom geometry, the existing `brand-gloss` treatment, and `Detail.module.css` for the rounded tall cards. Card colors are read directly from the first four visible software portfolio entries: dark green `#0b5a4f`, blue `#0a2f6b`, brown `#8a5a3c`, and teal `#0f766e`, with white text. This reuses visual colors only and does not assert project relationships. Each card now contains its own untruncated verified excerpt, linked issuer name, full certificate photo, original link and a project link when verified. The separate selected-document quote panel, its attribution phrase and the redundant “متن خوانا و جزئیات” action have been removed from the homepage. Issuer attribution is conveyed by each card heading and the blockquote's original-image citation. Mobile uses a contained swipe row like the portfolio; all four issuers and excerpts remain in initial HTML. Typography uses the existing IranYekanRegular, IranYekanBold and IranYekanHeavy families. No generated documentary imagery, SPECIAL badges or award claims were added.

The collection, standalone document pages and embedded project evidence now reuse `components/launches/Launches.module.css` for page width/padding, breadcrumbs, page headers, gallery/card layout, document-image framing, card-body typography, links and enlargement-dialog appearance. The repository has no separate successful-launch detail route; its gallery and modal are the actual reference templates. Existing project page identities and canonical URLs remain intact.

## Changed files

- `lib/client-appreciations.ts`: typed documentary content, null unknowns, partial transcription, editorial summaries, quotes and internal verification notes.
- `lib/appreciation-schema.ts`: shared original-image schema referencing the existing Organization identity.
- `components/appreciations/`: homepage section, interactive selection, accessible original-image enlargement, readable evidence and shared styling.
- `app/(fa)/client-appreciations/`: collection and two statically generated detail pages, metadata and JSON-LD.
- `app/(fa)/HomeClient.tsx`: section placement only, preserving existing edits.
- `components/portfolio/ClientProfile.tsx`: evidence for the two matched projects and links back to the collection.
- `app/sitemap.ts`: collection and standalone document URLs, preserving existing sitemap edits.
- `public/images/client-appreciations/`: four originals and eight derivatives.
- `scripts/client-appreciations-qa.cjs`: repeatable browser validation. Requires Playwright available from the project or the user's Node modules. Run `node scripts/client-appreciations-qa.cjs http://127.0.0.1:4182` from the source directory.

## Original preservation and processing

All four copied original WebP files were checked against the supplied Downloads files using SHA-256: all four are byte-for-byte identical. They remain 1400 × 1400, under `public/images/client-appreciations/originals/`.

Only white exterior margins were removed for previews. There was no generative editing, perspective synthesis, textual reconstruction, or alteration of signatures/stamps. Crop rectangles `(left, top, width, height)`:

| Document | Rectangle | Preview | Thumbnail width |
| --- | --- | --- | --- |
| Almas Sharq | 80, 225, 1240, 950 | 1240 × 950 | 360 |
| Mirwais Yaqoobi | 80, 232, 1240, 936 | 1240 × 936 | 360 |
| Afghan Ariana | 80, 230, 1240, 940 | 1240 × 940 | 360 |
| ARG COMPANY | 245, 80, 910, 1240 | 910 × 1240 | 360 |

Previews use WebP quality 92; thumbnails use quality 84. Next Image supplies responsive sizes. Images have explicit dimensions and use containment to preserve documentary proportions. Closed enlargement dialogs load originals lazily. Ordinary original links work without JavaScript.

## Validation

- Production build: passed; 86 static pages generated.
- Typecheck: passed; also included in the final production builds.
- Repository lint: zero errors, one existing `@next/next/no-head-element` warning at `components/SiteDocument.tsx:80`.
- Existing relevant tests: `node --test tests/crawl-hygiene.test.mjs tests/phase3-seo.test.mjs` — 26 passed.
- Browser: 1440px desktop and 360px mobile; four in-card excerpts and linked issuer names, requested homepage labels/panel absent, keyboard enlargement for all four cards, modal Tab containment, Escape, restored focus, touch enlargement/close, and no horizontal overflow. Issuer selection controls are no longer needed because every card displays its own text.
- Computed font families: the new heading and body match the neighboring successful-launches section.
- Additional visual regression checks: homepage top/bottom SVG paths exactly match the portfolio's corresponding wave paths; portfolio background and heading size match. Collection/standalone H1 family, size, weight and line height exactly match `/successful-launches`. Evidence-card headings on the standalone Almas page and existing ARG/Mirwais pages exactly match launch-card headings (IranYekanBold, 18px, weight 400, line height 32.4px at desktop).
- Detail screenshots: `screenshots/client-appreciations-detail-desktop.png` and `screenshots/client-appreciations-detail-mobile.png`; both visually inspected.
- Local HTTP 200 for homepage, collection, both standalone details and both matched projects; nonexistent document HTTP 404.
- One H1 per tested page, self-canonical URLs, indexable metadata, crawlable initial issuer names/quotes/transcriptions, ordinary evidence links and no-JavaScript collection links.
- All tested original/detail/project links return HTTP 200. Sitemap includes the collection, standalone details and matched projects. Robots allows `/` and disallows `/api/`.
- JSON-LD parses on all tested pages; no Review/AggregateRating nodes were introduced. The collection uses CollectionPage/ItemList; standalone documents use WebPage/ImageObject with BreadcrumbList and the site's existing Organization identity.
- No browser page errors in the completed automated run.
- Desktop and mobile screenshots were visually inspected in the parent session. The separate design evaluator lacked tool/image access and could not independently inspect the result; no independent aesthetic approval is claimed.

## Facts still requiring confirmation

- Afghan Ariana: full legal name and exact portfolio association remain unknown. No link to Ariana Motor is inferred. The legible document date is `1 MAY 2025` (`2025-05-01`).
- Mirwais: the document heading identifies `کلینیک OPD میرویس یعقوبی`; its logo reads `MIRWAIS YAQOOBI DIAGNOSTIC CENTER` / MDC. The exact registered legal name remains unconfirmed. The existing project match is based on the distinctive name, MDC identity and the supplied launch poster already in the repository.
- ARG: `ARG COMPANY` is the legible issuer name; the expanded legal name is unknown. The existing project match is based on the ARG identity and company launch poster in the repository. The photograph documents website/database cooperation; no additional module or measurable business result is inferred.
- Almas Sharq: the database collaboration is readable, but a verified matching project page was not found; `projectUrl` remains null.
- Dates for Almas, Mirwais and ARG, all signatory identities, and all official issuer website URLs remain unset.
- Transcriptions are explicitly partial. Persian spacing is normalized for readability; stamps, signatures and omitted portions must be consulted in the originals. Customer statements stay attributed quotes rather than independently verified performance measurements.
- The pre-existing Mirwais/ARG project profiles contain some literal question-mark copy elsewhere in their existing body content. That unrelated content was retained; the new evidence sections have readable Persian text.
