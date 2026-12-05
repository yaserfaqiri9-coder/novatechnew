import EnglishServicePage, { englishServiceMetadata } from "../_components/EnglishServicePage";
import { englishServicePages } from "@/lib/english-service-pages";

const page = englishServicePages.database;
export const metadata = englishServiceMetadata(page);
export default function CustomDatabasePage() { return <EnglishServicePage page={page} />; }
