import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { buildMetadata } from "@/lib/metadata";
import { breadcrumbSchema, faqSchema, graph, serviceSchema, webPageSchema } from "@/lib/seo";
import { companyInfo, siteUrl } from "@/lib/site-content";
import type { EnglishServicePage as EnglishServiceContent } from "@/lib/english-service-pages";
import styles from "./EnglishPages.module.css";

export function englishServiceMetadata(page: EnglishServiceContent) {
  return buildMetadata({
    fullTitle: page.title,
    title: page.title,
    description: page.description,
    path: page.path,
    locale: "en_AF",
  });
}

export default function EnglishServicePage({ page }: { page: EnglishServiceContent }) {
  const breadcrumb = [{ name: "Home", path: "/en" }, { name: page.heading, path: page.path }];
  return <article className={styles.page}>
    <JsonLd data={graph(
      webPageSchema({ path: page.path, name: page.title, description: page.description, inLanguage: "en-AF", breadcrumb }),
      breadcrumbSchema(breadcrumb),
      serviceSchema({ path: page.path, name: page.heading, description: page.description, serviceType: page.serviceType }),
      faqSchema(page.faqs),
    )} />
    <header className={styles.hero}>
      <div className={styles.shell}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/en">Home</Link><span aria-hidden="true">/</span><span aria-current="page">{page.heading}</span></nav>
        <p className={styles.eyebrow}>{page.eyebrow}</p>
        <h1>{page.heading}</h1>
        <p className={styles.lede}>{page.introduction}</p>
        <div className={styles.actions}><Link className={styles.primary} href="/contact">Discuss a project</Link><a className={styles.secondary} href={`mailto:${companyInfo.email}`}>Email Novatech</a></div>
      </div>
    </header>
    <div className={styles.shell}>
      {page.sections.map((section, index) => <section key={section.heading} className={index % 2 ? styles.softSection : styles.section} aria-labelledby={`section-${index}`}>
        <h2 id={`section-${index}`}>{section.heading}</h2>
        {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        {section.bullets && <ul>{section.bullets.map((item) => <li key={item}>{item}</li>)}</ul>}
      </section>)}
      <section className={styles.section} aria-labelledby="faq-title">
        <h2 id="faq-title">Frequently asked questions</h2>
        <div className={styles.faq}>{page.faqs.map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div>
      </section>
      <nav className={styles.related} aria-label="Related Novatech services">
        <h2>Explore related services</h2>
        <ul>{page.related.map((item) => <li key={item.href}><Link href={item.href}>{item.label} <span aria-hidden="true">→</span></Link></li>)}</ul>
      </nav>
      <p className={styles.location}>Novatech Technology Solutions · Herat, Afghanistan · <a href={`mailto:${companyInfo.email}`}>{companyInfo.email}</a></p>
    </div>
  </article>;
}

export function englishCompanyMetadata() {
  return buildMetadata({
    title: "Novatech Technology Solutions | Software Company in Herat, Afghanistan",
    fullTitle: "Novatech Technology Solutions | Software Company in Herat, Afghanistan",
    description: "Meet Novatech Technology Solutions, a software company based in Herat, Afghanistan, building custom business software, databases, ERP and websites.",
    path: "/en",
    locale: "en_AF",
  });
}

export function EnglishCompanyPage() {
  const path = "/en";
  const title = "Novatech Technology Solutions | Software Company in Herat, Afghanistan";
  const description = "Meet Novatech Technology Solutions, a software company based in Herat, Afghanistan, building custom business software, databases, ERP and websites.";
  const breadcrumb = [{ name: "Home", path }];
  const services = [
    ["/en/software-development-afghanistan", "Custom software development", "Software scoped to documented business workflows."],
    ["/en/custom-database-development-afghanistan", "Custom database development", "Connected records, permissions and reports built around operational data."],
    ["/en/erp-accounting-software-afghanistan", "ERP and accounting software", "Compare custom business systems with the published Mashal and Nazer products."],
    ["/en/website-design-afghanistan", "Website design and development", "Company and e-commerce websites planned for their audiences and purpose."],
    ["/en/oil-and-gas-erp-afghanistan", "Mashal oil and gas ERP", "The published product page for petroleum trading operations."],
    ["/en/case-studies", "Published case studies", "Project information drawn from Novatech's published records."] ,
  ];
  return <article className={styles.page}>
    <JsonLd data={graph(
      webPageSchema({ path, name: title, description, inLanguage: "en-AF", breadcrumb }),
      breadcrumbSchema(breadcrumb),
    )} />
    <header className={styles.hero}><div className={styles.shell}>
      <p className={styles.eyebrow}>Software and technology services · Herat, Afghanistan</p>
      <h1>Novatech Technology Solutions</h1>
      <p className={styles.lede}>Novatech is a software and technology services company based in Herat, serving businesses and organisations in Herat and across Afghanistan. The team works on custom software, database design, business systems, ERP, accounting products, websites and graphic design.</p>
      <div className={styles.actions}><Link className={styles.primary} href="/contact">Contact the team</Link><Link className={styles.secondary} href="/en/case-studies">Explore published projects</Link></div>
    </div></header>
    <div className={styles.shell}>
      <section className={styles.section}><h2>What Novatech works on</h2><p>Projects begin with requirements analysis: the business process, users, records, reports and delivery needs are agreed before scope is set. Depending on the project, work may include database design, implementation, deployment, user training and support.</p></section>
      <section className={styles.section}><h2>Published products</h2><p><Link href="/en/oil-and-gas-erp-afghanistan">Mashal</Link> is Novatech&apos;s oil and gas ERP for petroleum trading operations. Nazer is presented on the company&apos;s Dari-language site as an accounting and financial-management product; details can be confirmed with the team.</p></section>
      <section className={styles.section}><h2>Services and information</h2><div className={styles.serviceGrid}>{services.map(([href, name, summary]) => <Link className={styles.serviceCard} href={href} key={href}><h3>{name}</h3><p>{summary}</p><span>Read more →</span></Link>)}</div></section>
      <section className={styles.section}><h2>How to evaluate a project</h2><p>Before comparing providers, write down the workflow to support, the information the system must store, the reports users need, integrations, data migration, hosting, training and ongoing support. That scope makes proposals easier to compare without relying on broad claims.</p><p>Novatech&apos;s office is at Almas Sharq Commercial Complex, 6th Floor, Herat, Afghanistan. Contact the team to discuss requirements or arrange a product demonstration.</p></section>
      <p className={styles.location}>{companyInfo.nameEn} · Herat, Afghanistan · <a href={`mailto:${companyInfo.email}`}>{companyInfo.email}</a> · <a href={`tel:${companyInfo.primaryPhoneHref}`}>{companyInfo.primaryPhoneLabel}</a></p>
    </div>
  </article>;
}

export const englishCaseStudiesMetadata = buildMetadata({
  title: "Novatech Case Studies | Software and Website Projects",
  fullTitle: "Novatech Case Studies | Software and Website Projects",
  description: "Review Novatech project records for custom business systems, healthcare, manufacturing, travel, retail and website work in Afghanistan.",
  path: "/en/case-studies",
  locale: "en_AF",
});

const projectCopy = [
  ["alshefa-eye-hospital", "Al-Shifa Specialized Eye Hospital", "A custom hospital management software launch recorded in Novatech's project materials."],
  ["belal-yousof-nazari", "Belal Yousof Nazari Wool Glass Production", "A custom system for purchasing, production, warehouse and sales management."],
  ["ayub-ansar", "Ayub Ansar Slaughterhouse", "Custom software for the Ayub Ansar slaughterhouse, as described in the launch record."],
  ["wesal-travel", "Wesal Travel", "A custom management and database system recorded for Wesal Travel."],
  ["arg-company", "ARG Company", "A custom management and database system recorded for ARG Company."],
  ["wassa", "WASSA", "A custom management and database system recorded for WASSA, a women's social services organisation."],
  ["zaitoon-zamarrod", "Zaitoon Zamarrod", "A system implementation recorded in Novatech's launch materials."],
  ["qaderi-motorcycle", "Qaderi Afghan Ariana Motorcycles", "A system implementation and collaboration recorded for Qaderi Afghan Ariana Motorcycles."],
  ["mirwais-yaqoobi", "Mirwais Yaqoobi Diagnostic Center", "A system launch recorded for Mirwais Yaqoobi Diagnostic Center."],
  ["telionix", "Telionix", "A responsive e-commerce website project for displaying products on desktop and mobile."],
  ["noor-al-madinah-hospital", "Noor Al Madinah Hospital", "A hospital website presenting its departments, doctors and services to visitors."],
] as const;

export function EnglishCaseStudiesPage() {
  const path = "/en/case-studies";
  const title = "Novatech Case Studies | Software and Website Projects";
  const description = "Review Novatech project records for custom business systems, healthcare, manufacturing, travel, retail and website work in Afghanistan.";
  const breadcrumb = [{ name: "Home", path: "/en" }, { name: "Case studies", path }];
  return <article className={styles.page}>
    <JsonLd data={graph(
      { ...webPageSchema({ path, name: title, description, inLanguage: "en-AF", breadcrumb }), "@type": "CollectionPage", mainEntity: { "@id": `${siteUrl}${path}#projects` } },
      breadcrumbSchema(breadcrumb),
      { "@type": "ItemList", "@id": `${siteUrl}${path}#projects`, numberOfItems: projectCopy.length,
        itemListElement: projectCopy.map(([slug, name], index) => ({ "@type": "ListItem", position: index + 1, name, url: `${siteUrl}/portfolio/${slug}` })) },
    )} />
    <header className={styles.hero}><div className={styles.shell}><nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/en">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Case studies</span></nav><p className={styles.eyebrow}>Published project records</p><h1>Novatech Case Studies</h1><p className={styles.lede}>These summaries stay within the information published in Novatech&apos;s project and launch records. The linked project pages are currently available in Dari and may contain more detail; no unrecorded figures or results are added here.</p></div></header>
    <div className={styles.shell}><section className={styles.projectGrid} aria-label="Published projects">{projectCopy.map(([slug, name, summary]) => <article className={styles.projectCard} key={slug}><p className={styles.eyebrow}>Afghanistan · Novatech project record</p><h2>{name}</h2><p>{summary}</p><Link href={`/portfolio/${slug}`} lang="fa-AF">Read the published Dari project profile →</Link></article>)}</section><p className={styles.location}>{companyInfo.nameEn} · <Link href="/en">Company and services</Link></p></div>
  </article>;
}
