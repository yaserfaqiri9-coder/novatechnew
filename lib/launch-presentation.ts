import type { SuccessfulLaunch } from "./successful-launches";
import { productScreenshots } from "./product-screenshots";

/** Screens belong in opened launch details; card covers keep the original art. */
export function launchDetailPresentation(launch: SuccessfulLaunch): SuccessfulLaunch {
  const screenshots = productScreenshots[launch.slug];
  if (!screenshots) return launch;
  return {
    ...launch,
    posters: screenshots.map((image) => ({
      ...image,
      thumb: image.src,
      thumbWidth: image.width,
      thumbHeight: image.height,
    })),
  };
}
