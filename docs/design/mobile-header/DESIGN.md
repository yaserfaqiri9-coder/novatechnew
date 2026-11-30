# Mobile header reference and implementation

Reference: https://websima.com/portfolio/sehramiz/

Inspected on 2026-10-22 using Chromium with the iPhone 13 device profile,
a 390 × 844 CSS-pixel viewport, loaded fonts, and completed header entrance.
Scope: the shared mobile header, its services trigger, and consultation action.

![Reference header](reference.png)

![Novatech implementation](implementation.png)

## Measured reference

Values below come from browser bounding rectangles and computed styles, with
the reference's `header.css` and `global.css` used to confirm the CSS rules.
They are measurements, not estimates from the screenshot.

| Element | Reference at 390px | Novatech implementation at 390px |
| --- | --- | --- |
| Main header height, excluding hanging notch | 78.55px | 78.59px |
| Outer horizontal padding | 14px | 14px |
| Grid | Flexible side / 70px logo / flexible side | Same |
| Grid gap / top padding | 14px / 14px | Same |
| Logo circle | 32.19px | 32.19px; existing Novatech emblem |
| Logotype box | 67.89 × 21.86px | Same box; existing Novatech wordmark |
| Upper navy tab | 119 × 12.59px | Existing matching proportions |
| Hanging white notch | 126 × 35px | 126 × 35px |
| Consultation button | 103.78 × 33.59px | 100.64 × 33.59px |
| Consultation button position | x=14px, y=29.47px | x=14px, y=29.50px |
| Consultation font size / line height | 9.8px / 19.6px | Same |
| Consultation font | Yekan Bakh variable, `wght` 500 | Existing IranYekanX, weight 500 |
| Consultation radius | 12.6px | 12.6px |
| Consultation fill | `#f6f5fa` | Same |
| Button and services text | `#050033` | Same |
| Services font size / line height | 11.2px / 22.4px | Same |
| Services icon / text gap | 15.4px / 5.6px | Same box and gap |

## Anatomy and behavior

- White RTL header with consultation at the left, logo centered, and services
  at the right. The logotype extends into a white notch below the main row.
- The services icon combines a square, triangle, and circle. Reuse Novatech's
  existing geometric services SVG rather than the previous hamburger icon.
- Replace the visible trigger label with «خدمات نواتیک»; keep the working
  navigation drawer and its existing links, focus handling, and close controls.
- Preserve Novatech's emblem, wordmark, and mint badge accents (`#54dcc6`).
- Keep consultation navigation to `/contact`. A transparent extension preserves
  at least a 44px tap height around the compact visual consultation button.
- Apply the typography, colors, and notch adjustment below 800px. Desktop
  navigation layout and styling stay as before.

## Implementation limits

The source uses Yekan Bakh; the project already supplies IranYekanX. No reference
font was downloaded or bundled. Letter shapes and text widths therefore differ
slightly, including the approximately 3px difference in consultation width.
The services label also has different words. This is a measured adaptation,
not a claim of identical pixels or copied branding.

Websima's mobile services trigger is inserted when its JavaScript detects a
mobile user agent. Merely narrowing a desktop browser initially left that side
blank. The final capture and measurements use an actual mobile device profile.

## Validation

Playwright checked 320, 375, 390, 430, and 799px widths without horizontal overflow.
At 800 and 1440px, unchanged visible controls matched their pre-edit layout,
fonts, colors, padding, and sizes. The renamed tablet trigger also remains
available. Drawer open/close, Escape, consultation destination, and sticky
header behavior passed. Screenshots at 320, 390, and 430px were captured, with
320 and 390px inspected visually alongside the mobile reference.

Targeted ESLint for `components/Header.tsx` and `git diff --check` passed.
No production deployment was performed.
