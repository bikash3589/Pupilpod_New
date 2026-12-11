import type { Metadata } from "next";
import LibrarySectionPage from "../library-section-page";
import CatalogSummary from "./catalog-summary";

export const metadata: Metadata = {
  title: "Catalog Summary | Library",
  description: "View and export a filtered summary of the library catalog.",
};

export default function CatalogSummaryPage() {
  return (
    <LibrarySectionPage title="Catalog Summary">
      <CatalogSummary />
    </LibrarySectionPage>
  );
}
