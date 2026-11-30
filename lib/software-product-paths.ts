/**
 * Paths rendered with the software product layout. Kept apart from
 * `software-products.ts` so the footer's client component can import it
 * without pulling every product's copy into the browser bundle; a test checks
 * the two stay in step.
 */
export const softwareProductPaths = [
  "/accounting-software",
  "/portfolio/restaurant-pos",
  "/portfolio/supermarket-management-system",
  "/portfolio/warehouse-management-system",
  "/portfolio/logistics-management-system",
  "/portfolio/travel-agency-system",
  "/portfolio/attendance-system",
  "/portfolio/fuel-station-management-system",
  "/portfolio/tailoring-management-system",
];
