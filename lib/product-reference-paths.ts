import { softwareProductPaths } from "./software-product-paths";
import { mashalCanonicalPath } from "./mashal-paths";

/** The shared product pages plus the specialised Mashal hub. */
export const productReferencePaths = [...softwareProductPaths, mashalCanonicalPath];
