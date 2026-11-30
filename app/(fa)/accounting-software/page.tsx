import JsonLd from "@/components/JsonLd";
import SoftwareProductPage from "@/components/product/SoftwareProductPage";
import { buildMetadata } from "@/lib/metadata";
import {
  breadcrumbSchema,
  faqSchema,
  graph,
  serviceSchema,
  softwareApplicationSchema,
  webPageSchema,
} from "@/lib/seo";
import { serviceByKey } from "@/lib/services";
import { nazerProduct, nazerScope, relatedSoftware } from "@/lib/software-products";

const service = serviceByKey["accounting-software"];

const breadcrumbs = [
  { name: "صفحه اصلی", path: "/" },
  { name: "ناظر؛ نرم افزار حسابداری", path: service.path },
];

const description = nazerProduct.seoDescription;

export const metadata = buildMetadata({
  fullTitle: nazerProduct.seoTitle,
  title: "ناظر؛ نرم افزار حسابداری",
  description,
  path: service.path,
  image: nazerProduct.image.src,
  imageAlt: nazerProduct.image.alt,
});

export default function AccountingSoftwarePage() {
  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema({
            path: service.path,
            name: nazerProduct.seoTitle,
            description,
          }),
          breadcrumbSchema(breadcrumbs),
          serviceSchema({
            path: service.path,
            // Same name as this service's entry in the Organization offer
            // catalog, which shares the `#service` @id.
            name: service.navLabel,
            description,
            serviceType: service.serviceType,
            offerCatalog: [
              ...nazerProduct.modules.map((module) => module.title),
              ...(nazerProduct.extensions ?? []).map((extension) => extension.title),
            ],
          }),
          // Nazer is a product, so it is also described as one. Its feature
          // list is exactly the scope the page states; no platform is claimed
          // because the page publishes none.
          softwareApplicationSchema({
            path: service.path,
            name: "Nazer",
            alternateName: "ناظر؛ نرم افزار حسابداری",
            description,
            images: [],
            applicationSubCategory: "Accounting software",
            operatingSystem: null,
            featureList: nazerScope,
          }),
          faqSchema(nazerProduct.faq),
        )}
      />

      <SoftwareProductPage product={nazerProduct} related={relatedSoftware(nazerProduct.path)} formSource="accounting-demo" />
    </>
  );
}
