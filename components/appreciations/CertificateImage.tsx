import type { ClientAppreciation } from "@/lib/client-appreciations";
import CertificateViewer from "./CertificateViewer";

/** Send image metadata to the browser; the document transcript stays on the server. */
export type CertificateImageData = Pick<ClientAppreciation,
  "issuerName" | "previewImage" | "originalImage" | "alt" | "width" | "height"
>;

export default function CertificateImage({ document, appearance = "default" }: {
  document: ClientAppreciation;
  appearance?: "default" | "launch";
}) {
  const { issuerName, previewImage, originalImage, alt, width, height } = document;
  return <CertificateViewer document={{ issuerName, previewImage, originalImage, alt, width, height }} appearance={appearance} />;
}
