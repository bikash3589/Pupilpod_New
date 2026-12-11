import type { Metadata } from "next";
import LibrarySectionPage from "../library-section-page";
import BrowseLibrary from "./browse-library";

export const metadata: Metadata = {
  title: "Browse The Library | Library",
  description: "Search and browse the library collection.",
};

export default function BrowseLibraryPage() {
  return (
    <LibrarySectionPage title="Browse The Library">
      <BrowseLibrary />
    </LibrarySectionPage>
  );
}
