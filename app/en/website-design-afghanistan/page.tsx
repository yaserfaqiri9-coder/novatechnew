import EnglishServicePage, { englishServiceMetadata } from "../_components/EnglishServicePage";
import { englishServicePages } from "@/lib/english-service-pages";

const page = englishServicePages.website;
export const metadata = englishServiceMetadata(page);
export default function WebsiteDesignPage() { return <EnglishServicePage page={page} />; }
