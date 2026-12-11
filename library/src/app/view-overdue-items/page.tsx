import type { Metadata } from "next";
import LibrarySectionPage from "../library-section-page";
import OverdueItems from "./overdue-items";

export const metadata: Metadata = {
  title: "View Overdue Items | Library",
  description: "Review active library loans past their return due date.",
};

export default function ViewOverdueItemsPage() {
  return (
    <LibrarySectionPage title="View Overdue Items">
      <OverdueItems />
    </LibrarySectionPage>
  );
}
