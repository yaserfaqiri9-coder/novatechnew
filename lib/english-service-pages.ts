export type EnglishFaq = { question: string; answer: string };

export type EnglishServicePage = {
  path: string;
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  introduction: string;
  serviceType: string;
  sections: { heading: string; paragraphs: string[]; bullets?: string[] }[];
  faqs: EnglishFaq[];
  related: { href: string; label: string }[];
};

export const englishServicePages: Record<string, EnglishServicePage> = {
  software: {
    path: "/en/software-development-afghanistan",
    title: "Custom Software Development in Afghanistan | Novatech",
    description: "Custom business software development in Herat and across Afghanistan. Novatech maps your workflow, builds the required system and supports rollout and training.",
    eyebrow: "Custom software development · Herat, Afghanistan",
    heading: "Software built around the way your business works",
    introduction: "Novatech Technology Solutions analyses business workflows and develops custom software for operational, financial and management needs. Projects begin with requirements and scope; functions and delivery are agreed before implementation.",
    serviceType: "Custom business software development",
    sections: [
      { heading: "Start with the workflow", paragraphs: ["We document the people, documents, approvals and reports involved in the work. That gives the project a defined scope before screens and database structures are built.", "The result may be a focused application or a connected set of operational modules. The appropriate scope depends on the work that needs to be supported."] },
      { heading: "A practical delivery process", paragraphs: ["The work can include requirements analysis, database design, implementation, review, deployment, user training and agreed post-launch support. Data migration, integrations and hosting are scoped separately after technical review."], bullets: ["Define users, roles and daily tasks", "Map records and the reports they must support", "Review working screens and workflows", "Plan deployment, training and support with the client"] },
      { heading: "Existing systems and custom work", paragraphs: ["A custom system is useful when important workflows do not fit a general product. It is not automatically the right choice for every business; the scope, maintenance needs and existing tools should be compared before a decision."] },
    ],
    faqs: [
      { question: "How is a custom software project priced?", answer: "There is no fixed price in the published information. Cost depends on agreed modules, user roles, data structure, reports, integrations, migration, deployment and support. Novatech scopes these items after requirements analysis." },
      { question: "Can Novatech work with a company in another Afghan province?", answer: "The company is based in Herat and describes service coverage across Afghanistan. The delivery approach for each project is agreed with the client." },
      { question: "Does every project need to replace accounting software?", answer: "No. The architecture is decided from the workflow and existing systems; a project may integrate with or retain an existing tool when appropriate." },
    ],
    related: [
      { href: "/en/custom-database-development-afghanistan", label: "Custom database development" },
      { href: "/en/erp-accounting-software-afghanistan", label: "ERP and accounting systems" },
      { href: "/en/case-studies", label: "Published project profiles" },
    ],
  },
  database: {
    path: "/en/custom-database-development-afghanistan",
    title: "Custom Database Design in Afghanistan | Novatech",
    description: "Custom database design and development in Herat, Afghanistan: connected business records, permissions and reports scoped to your workflows and existing data.",
    eyebrow: "Database design and development · Afghanistan",
    heading: "A database that keeps business records connected",
    introduction: "Novatech designs databases as part of business systems: records, relationships and reports are planned around the actual process. The goal is to make the source of a figure or status traceable through the records that produced it.",
    serviceType: "Custom database design and development",
    sections: [
      { heading: "Model the records before building reports", paragraphs: ["Customer, supplier, purchase, sale, stock and financial records should have clear relationships. A shared data model helps teams work from the same operational information instead of reconciling disconnected spreadsheets by hand."], bullets: ["Identify the records and their owners", "Define links between operational and financial events", "Plan permissions and the reports each role needs", "Review import and migration requirements before moving data"] },
      { heading: "Fit the design to the use case", paragraphs: ["The right structure differs between a clinic, a manufacturer and a trading company. Novatech's published work includes custom systems described for healthcare, production, travel and business management; each project page records only the details available for that project."] },
      { heading: "Migration and data quality", paragraphs: ["Existing records can be assessed for format, duplication, missing values and relationships before migration is scoped. No fixed migration volume or completion time is promised before reviewing the source data."] },
    ],
    faqs: [
      { question: "Can a custom database connect purchasing, stock and accounting?", answer: "Yes, when those workflows are included in the agreed scope. The data model can link purchase documents, inventory movements and financial records so reports can be traced to their sources." },
      { question: "Can data be imported from Excel?", answer: "Migration is assessed after reviewing the files, data quality and target structure. The fields and records included are agreed before import." },
      { question: "Does Novatech build databases in Herat?", answer: "Novatech is based in Herat and lists database design among its services for businesses and organisations in Afghanistan." },
    ],
    related: [
      { href: "/en/software-development-afghanistan", label: "Custom software development" },
      { href: "/en/erp-accounting-software-afghanistan", label: "ERP and accounting systems" },
      { href: "/en/case-studies", label: "Published project profiles" },
    ],
  },
  erp: {
    path: "/en/erp-accounting-software-afghanistan",
    title: "ERP and Accounting Software in Afghanistan | Novatech",
    description: "ERP and accounting software for Afghan businesses. Compare general accounting with Novatech's Mashal oil and gas ERP and Nazer accounting product.",
    eyebrow: "ERP, accounting and business systems · Afghanistan",
    heading: "Choose a system for the work you need to control",
    introduction: "Novatech develops business systems and provides two named products in its published material: Mashal for oil and gas trading operations, and Nazer for accounting and financial management. Custom ERP work is scoped to the client's processes rather than presented as one fixed package.",
    serviceType: "ERP, accounting and business management software",
    sections: [
      { heading: "General accounting and operational ERP solve different problems", paragraphs: ["Accounting software records financial documents and balances. An operational ERP also connects the events behind those documents: purchasing, delivery, stock movement, sales, approvals and settlement. A business may need one or both, depending on how much work is still managed outside the accounting system."] },
      { heading: "Published Novatech products", paragraphs: ["Mashal is described on its English product page as an oil and gas ERP connecting contracts, loading, transport, tanks, sales, partner accounts and profit reports. Nazer is presented as an accounting and financial-management product. Its scope should be confirmed in a demonstration before purchase."], bullets: ["Mashal: petroleum trading and operations", "Nazer: accounting and financial management", "Custom business systems: modules scoped from workflow requirements"] },
      { heading: "Plan implementation in stages", paragraphs: ["A rollout can be scoped around the most important workflow first, then expanded after the team reviews real use. Data migration, permissions, training, integrations and support should be agreed as part of the project plan."] },
    ],
    faqs: [
      { question: "What solution fits purchasing, sales, warehouse and accounting?", answer: "The choice depends on the links the business needs between documents and reports. A system should be evaluated on whether its records connect purchasing, sales, stock movements and financial postings in the required workflow." },
      { question: "Is a custom ERP always better than a general product?", answer: "No. A general product may be sufficient for standard workflows. Custom development is considered when a documented business process or reporting need is not covered adequately by available tools." },
      { question: "What is the difference between Mashal and Nazer?", answer: "Novatech describes Mashal as an oil and gas ERP for petroleum trading operations, while Nazer is an accounting and financial-management product. Confirm the required modules in a product demonstration." },
    ],
    related: [
      { href: "/en/oil-and-gas-erp-afghanistan", label: "Mashal oil and gas ERP" },
      { href: "/en/software-development-afghanistan", label: "Custom software development" },
      { href: "/en/custom-database-development-afghanistan", label: "Custom database development" },
    ],
  },
  website: {
    path: "/en/website-design-afghanistan",
    title: "Website Design and Development in Afghanistan | Novatech",
    description: "Business website design and development from Herat, Afghanistan. Novatech builds responsive company and e-commerce websites with clear content structure.",
    eyebrow: "Website design and development · Herat, Afghanistan",
    heading: "A business website built for its audience and purpose",
    introduction: "Novatech designs and develops company and e-commerce websites. The project begins with the site's audience, content, goals and required functionality, then turns those requirements into a responsive website structure.",
    serviceType: "Business website design and development",
    sections: [
      { heading: "Plan the information before the interface", paragraphs: ["A useful business website makes it clear what the organisation offers, who it serves and how a visitor can take the next step. Content structure, navigation and page purpose should be agreed before visual production."] },
      { heading: "Design and development in one project", paragraphs: ["The published portfolio includes corporate and e-commerce website work. The exact pages, languages, forms, product catalogue, integrations and content support are project-specific and should be confirmed in the proposal."], bullets: ["Responsive page layouts for mobile and desktop", "Clear navigation and service information", "Content and imagery prepared for the intended audience", "Technical handover and support scoped for the project"] },
      { heading: "Review the evidence", paragraphs: ["The project portfolio links to published examples, including Noor Al Madinah Hospital and Telionix. Each page describes the work shown there; those examples should not be read as a promise that every project includes the same features."] },
    ],
    faqs: [
      { question: "What should a company compare when ordering a website in Afghanistan?", answer: "Compare the agreed page list, languages, mobile behaviour, content ownership, forms, integrations, domain and hosting responsibilities, handover and post-launch support—not only the design mockup." },
      { question: "How much does a business website cost?", answer: "No universal price is stated. The scope depends on pages, languages, catalogue or booking features, integrations, content and ongoing services. A quote should follow a written scope." },
      { question: "Can Novatech design an e-commerce website?", answer: "E-commerce website work is represented in the published Telionix project profile. Requirements for a new store, payment flow and product catalogue should be confirmed for that project." },
    ],
    related: [
      { href: "/en/software-development-afghanistan", label: "Custom software development" },
      { href: "/en/custom-database-development-afghanistan", label: "Custom database development" },
      { href: "/en/case-studies", label: "Published website projects" },
    ],
  },
};
