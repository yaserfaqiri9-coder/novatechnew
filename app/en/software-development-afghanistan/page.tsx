import EnglishServicePage, { englishServiceMetadata } from "../_components/EnglishServicePage";
import { englishServicePages } from "@/lib/english-service-pages";

const page = englishServicePages.software;
export const metadata = englishServiceMetadata(page);
export default function SoftwareDevelopmentPage() { return <EnglishServicePage page={page} />; }
