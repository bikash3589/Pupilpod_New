import type { Metadata } from "next";
import LibrarySectionPage from "../library-section-page";
import ImportBook from "./import-book";

export const metadata: Metadata = {
  title: "Import Book | Library",
  description: "Import catalog items from a CSV file.",
};

export default function ImportBookPage() {
  return (
    <LibrarySectionPage title="Import Book">
      <ImportBook />
    </LibrarySectionPage>
  );
}
