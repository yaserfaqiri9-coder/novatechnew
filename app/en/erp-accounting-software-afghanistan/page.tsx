import EnglishServicePage, { englishServiceMetadata } from "../_components/EnglishServicePage";
import { englishServicePages } from "@/lib/english-service-pages";

const page = englishServicePages.erp;
export const metadata = englishServiceMetadata(page);
export default function ErpAccountingPage() { return <EnglishServicePage page={page} />; }
