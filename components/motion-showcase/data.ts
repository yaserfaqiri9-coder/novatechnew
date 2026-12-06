import { successfulLaunches } from "@/lib/successful-launches";

export type Poster = {
  key: string;
  href: string;
  title: string;
  kicker: string;
  image: string;
  alt: string;
  tint: string;
};

const selectedProjects = [
  { slug: "saddiqi-mashal", title: "گروپ صدیقی", system: "مشعل، ERP نفت و گاز" },
  { slug: "alshefa-eye-hospital", title: "شفاخانهٔ چشم الشفا", system: "سیستم مدیریت شفاخانه" },
  { slug: "belal-yousof-nazari", title: "بلال یوسف نظری", system: "سیستم مدیریت تولید و گدام" },
  { slug: "wesal-travel", title: "وصال تراول", system: "سیستم مدیریت شرکت سیاحتی" },
  { slug: "qaderi-motorcycle", title: "قادری موتورسیکلت", system: "سیستم اختصاصی مدیریت" },
  { slug: "ayub-ansar", title: "کشتارگاه ایوب انصار", system: "سیستم مدیریت کشتارگاه" },
];

/** One existing launch poster and the recorded project URL per customer. */
export const posters: Poster[] = successfulLaunches.map((launch) => {
  const project = selectedProjects.find((item) => item.slug === launch.slug);
  if (!launch?.projectHref || !launch.posters[0]) {
    throw new Error(`Missing showcase project or poster: ${launch.slug}`);
  }
  // Telionix's partnership artwork is the available full-size poster.
  const poster = launch.posters[launch.slug === "telionix" ? 1 : 0];
  return {
    key: launch.slug,
    href: launch.projectHref,
    title: project?.title ?? launch.client,
    kicker: project?.system ?? "سیستم اختصاصی مدیریت",
    image: poster.src,
    alt: poster.alt,
    tint: "29 129 128",
  };
});
