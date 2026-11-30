// Customer name and usage approved by the site owner; no customer financial data or logo is supplied.
import { companyInfo } from "@/lib/site-content";

export const mashalCaseStudyPath = "/portfolio/oil-and-gas-management-system";
export const mashalCaseStudy = {
  "fa": {
    "title": "مشعل در گروپ کمپنی‌های فواد صدیقی",
    "text": `گروپ کمپنی‌های فواد صدیقی از نرم‌افزار مشعل، محصول ${companyInfo.nameFa}، در جریان واقعی فعالیت‌های نفتی خود استفاده می‌کند. این پیاده‌سازی نمونهٔ استفادهٔ عملی مشعل در تجارت مواد نفتی افغانستان است.`,
    "link": "مشاهده نمونهٔ مشعل در گروپ کمپنی‌های فواد صدیقی"
  },
  "en": {
    "title": "Mashal at Fawad Siddiqi Group of Companies",
    "text": `Fawad Siddiqi Group of Companies uses Mashal, a product of ${companyInfo.nameEn}, in its day-to-day petroleum operations. This implementation is an example of Mashal in practical use in Afghanistan’s petroleum trade.`,
    "link": "View the Mashal implementation at Fawad Siddiqi Group of Companies"
  },
  "ps": {
    "title": "د فواد صدیقي د شرکتونو په ګروپ کې مشعل",
    "text": `د فواد صدیقي د شرکتونو ګروپ د ${companyInfo.brandName} (${companyInfo.nameEn}) محصول، مشعل نرم‌افزار، په خپلو ورځنیو نفتي فعالیتونو کې کاروي. دا پلي کول د افغانستان د نفتي موادو په سوداګرۍ کې د مشعل د عملي کارونې بېلګه ده.`,
    "link": "د فواد صدیقي د شرکتونو په ګروپ کې د مشعل د پلي کولو بېلګه وګورئ"
  }
} as const;
