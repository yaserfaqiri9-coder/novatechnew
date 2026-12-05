import { appreciationUrl, type ClientAppreciation } from "./client-appreciations";
import { siteUrl } from "./site-content";
import { ORGANIZATION_ID } from "./seo";

export function appreciationImageSchema(document: ClientAppreciation) {
  return {
    "@type": "ImageObject",
    "@id": `${siteUrl}${document.originalImage}#image`,
    contentUrl: `${siteUrl}${document.originalImage}`,
    thumbnailUrl: `${siteUrl}${document.previewImage}`,
    caption: document.alt,
    name: `تقدیرنامه ${document.issuerName}`,
    width: 1400, height: 1400,
    inLanguage: "fa-AF",
    about: { "@id": ORGANIZATION_ID },
    isPartOf: { "@id": `${siteUrl}${appreciationUrl(document).split("#")[0]}#webpage` },
  };
}
