/** Documentary wording is separate from our summaries. Never infer legal names or project matches. */
export type ClientAppreciation = {
  id: string;
  issuerName: string;
  issuerUrl: string | null;
  projectUrl: string | null;
  originalImage: string;
  previewImage: string;
  thumbnailImage: string;
  width: number;
  height: number;
  alt: string;
  subject: string;
  exactQuote: string;
  attribution: string;
  transcription: string[];
  transcriptionStatus: "partial";
  issuedDate: string | null;
  issuedDateLabel: string | null;
  verificationNotes: string[];
};

const imageRoot = "/images/client-appreciations";
export const clientAppreciations: ClientAppreciation[] = [
  {
    id: "almas-sharq", issuerName: "مجتمع تجارتی الماس شرق", issuerUrl: null, projectUrl: null,
    originalImage: `${imageRoot}/originals/novatech-certificate-almas-sharq.webp`,
    previewImage: `${imageRoot}/almas-sharq.webp`, thumbnailImage: `${imageRoot}/almas-sharq-thumb.webp`,
    width: 1240, height: 950,
    alt: "لوح سپاس مجتمع تجارتی الماس شرق به نواتیک برای طراحی و راه‌اندازی دیتابیس",
    subject: "قدردانی از طراحی و راه‌اندازی سیستم دیتابیس مجتمع.",
    exactQuote: "تلاش‌های این شرکت نقش بسزایی در ارتقای مدیریت اطلاعات، بهبود روند فعالیت‌ها و توسعه خدمات مجتمع داشته است.",
    attribution: "بخشی از لوح سپاس مجتمع تجارتی الماس شرق",
    transcription: [
      "مجتمع تجارتی الماس شرق — لوح سپاس",
      "محترم شرکت خدمات تکنالوژی و طراحی نواتیک (Novatech)",
      "بدینوسیله مراتب قدردانی و سپاس خود را از خدمات ارزشمند شرکت نواتیک (NovaTech) در طراحی و راه‌اندازی سیستم دیتابیس مجتمع ابراز می‌دارد. تلاش‌های این شرکت نقش بسزایی در ارتقای مدیریت اطلاعات، بهبود روند فعالیت‌ها و توسعه خدمات مجتمع داشته است.",
      "امید است همواره در سایه الطاف الهی، شاهد موفقیت‌ها و دستاوردهای روزافزون آن مجموعه محترم باشیم.",
    ],
    transcriptionStatus: "partial", issuedDate: null, issuedDateLabel: null,
    verificationNotes: ["متن اصلی خوانا بازنویسی شده؛ مهر و امضا رونویسی نشده‌اند. فاصله‌گذاری فارسی برای خوانایی یکسان شده است.", "تاریخ و نام امضاکننده مشخص نیست. صفحه پروژه تأییدشده‌ای در مخزن یافت نشد."],
  },
  {
    id: "mirwais-yaqoobi", issuerName: "کلینیک OPD میرویس یعقوبی", issuerUrl: null,
    projectUrl: "/portfolio/mirwais-yaqoobi",
    originalImage: `${imageRoot}/originals/novatech-certificate-mirwais-yaqoobi.webp`,
    previewImage: `${imageRoot}/mirwais-yaqoobi.webp`, thumbnailImage: `${imageRoot}/mirwais-yaqoobi-thumb.webp`,
    width: 1240, height: 936,
    alt: "لوح تقدیر کلینیک OPD میرویس یعقوبی به نواتیک برای سیستم مدیریت دیتابیس کلینیک",
    subject: "قدردانی از طراحی و ایجاد سیستم مدیریت دیتابیس کلینیک.",
    exactQuote: "خدمات صادقانه و تلاش‌های حرفه‌ای آن شرکت در بهبود روند کاری و تسهیل ارائه خدمات صحی قابل ستایش بوده و باعث ارتقای کیفیت خدمت‌رسانی به مریضان گردیده است.",
    attribution: "بخشی از لوح تقدیر کلینیک OPD میرویس یعقوبی",
    transcription: [
      "وزارت صحت عامه — ریاست صحت عامه هرات — کلینیک OPD میرویس یعقوبی — لوح تقدیر",
      "محترم شرکت خدمات تکنالوژی و طراحی نواتیک (Novatech)",
      "بدینوسیله کلینیک OPD میرویس یعقوبی از خدمات و همکاری ارزشمند شرکت خدمات تکنالوژی نواتیک در راستای طراحی و ایجاد سیستم مدیریت دیتابیس این کلینیک تقدیر و تشکر به عمل می‌آورد. خدمات صادقانه و تلاش‌های حرفه‌ای آن شرکت در بهبود روند کاری و تسهیل ارائه خدمات صحی قابل ستایش بوده و باعث ارتقای کیفیت خدمت‌رسانی به مریضان گردیده است.",
      "امید است که در تمام مراحل زندگی و فعالیت‌های آینده موفق و موفق‌تر باشید.",
    ],
    transcriptionStatus: "partial", issuedDate: null, issuedDateLabel: null,
    verificationNotes: ["عنوان صادرکننده از سربرگ کلینیک گرفته شده است. لوگو عبارت MIRWAIS YAQOOBI DIAGNOSTIC CENTER و MDC دارد؛ نام حقوقی کامل تأیید نشده است.", "تطبیق صفحه پروژه بر اساس نام میرویس یعقوبی، نشان MDC و پوستر راه‌اندازی موجود در مخزن است. تاریخ و نام امضاکننده مشخص نیست. مهر و امضا رونویسی نشده‌اند."],
  },
  {
    id: "afghan-ariana", issuerName: "Afghan Ariana", issuerUrl: null, projectUrl: null,
    originalImage: `${imageRoot}/originals/novatech-certificate-afghan-ariana.webp`,
    previewImage: `${imageRoot}/afghan-ariana.webp`, thumbnailImage: `${imageRoot}/afghan-ariana-thumb.webp`,
    width: 1240, height: 940,
    alt: "تقدیرنامه همکاری Afghan Ariana به نواتیک برای طراحی وب‌سایت رسمی",
    subject: "قدردانی از همکاری در طراحی وب‌سایت رسمی شرکت.",
    exactQuote: "همکاری با تیم متخصص و خلاق شما تجربه‌ای بسیار مثبت و حرفه‌ای بود.",
    attribution: "بخشی از تقدیرنامه همکاری Afghan Ariana",
    transcription: [
      "تقدیرنامه همکاری — CERTIFICATE OF APPRECIATION FOR COOPERATION",
      "با افتخار از خدمات تخصصی و حرفه‌ای شرکت توانمند NOVATECH در طراحی وبسایت رسمی شرکت AFGHAN ARIANA قدردانی می‌نماییم",
      "همکاری با تیم متخصص و خلاق شما تجربه‌ای بسیار مثبت و حرفه‌ای بود. کیفیت کار ارائه‌شده، خلاقیت در طراحی، رعایت دقیق زمان‌بندی پروژه و پیگیری مستمر در مراحل مختلف، نشان‌دهنده تعهد بالای شما به رضایت مشتری است.",
    ],
    transcriptionStatus: "partial", issuedDate: "2025-05-01", issuedDateLabel: "1 MAY 2025",
    verificationNotes: ["نام نمایش‌داده‌شده روی سند Afghan Ariana است؛ نام حقوقی کامل و نشان روی مهر نیازمند تأیید مشتری است.", "ارتباط با Ariana Motor یا صفحه پروژه دیگری تأیید نشده است. تاریخ 1 MAY 2025 خواناست. بخش پایانی، مهر و امضا رونویسی نشده‌اند."],
  },
  {
    id: "arg-company", issuerName: "ARG COMPANY", issuerUrl: null, projectUrl: "/portfolio/arg-company",
    originalImage: `${imageRoot}/originals/novatech-certificate-arg-company.webp`,
    previewImage: `${imageRoot}/arg-company.webp`, thumbnailImage: `${imageRoot}/arg-company-thumb.webp`,
    width: 910, height: 1240,
    alt: "تقدیرنامه ARG COMPANY به نواتیک برای وب‌سایت فروش آنلاین و سیستم مدیریت دیتابیس",
    subject: "قدردانی از طراحی و پیاده‌سازی وب‌سایت فروش آنلاین و سیستم مدیریت دیتابیس.",
    exactQuote: "تخصص، تعهد و خلاقیت شما در ارائه راه‌حل‌های دیجیتال پیشرفته، تاثیر زیادی در پیشرفت کسب‌وکار ما داشته است.",
    attribution: "بخشی از تقدیرنامه ARG COMPANY",
    transcription: [
      "Certificate Of Appreciation — ARG COMPANY",
      "از همکاری بی‌نظیر و عملکرد ممتاز شرکت NOVATECH در طراحی و پیاده‌سازی (وبسایت فروش آنلاین و سیستم مدیریت دیتابیس)، که با دقت و تخصص بالا انجام شد، صمیمانه سپاسگزاریم!",
      "تخصص، تعهد و خلاقیت شما در ارائه راه‌حل‌های دیجیتال پیشرفته، تاثیر زیادی در پیشرفت کسب‌وکار ما داشته است. این همکاری به ما کمک کرد تا به شیوه‌ای نوین و به‌روز به اهداف تجاری خود دست یابیم و تجربه‌ای بی‌نظیر را برای مشتریان خود رقم بزنیم.",
      "با تشکر از شما!",
    ],
    transcriptionStatus: "partial", issuedDate: null, issuedDateLabel: null,
    verificationNotes: ["فقط نام ARG COMPANY روی سند خواناست؛ نام حقوقی کامل نیازمند تأیید مشتری است. تطبیق پروژه بر اساس نام ARG و پوستر موجود کمپنی ارگ در مخزن است.", "تاریخ و نام امضاکننده مشخص نیست. مهر رونویسی نشده است. ادعاهای نتیجه در نقل‌قول، اظهارات صادرکننده‌اند و سنجه مستقل نیستند."],
  },
];

/** Existing project pages hold evidence rather than creating duplicate detail pages. */
export function appreciationUrl(document: ClientAppreciation) {
  return document.projectUrl ? `${document.projectUrl}#client-appreciation` : `/client-appreciations/${document.id}`;
}

export const standaloneAppreciations = clientAppreciations.filter((document) => !document.projectUrl);
