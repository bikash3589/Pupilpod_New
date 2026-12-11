import type { Metadata } from "next";
import LibrarySectionPage from "../library-section-page";
import BulkCheckout from "./bulk-checkout";

export const metadata: Metadata = {
  title: "Library Bulk Checkout | Library",
  description: "Check out available library items to a student.",
};

export default function ManageBulkCheckoutBooksPage() {
  return (
    <LibrarySectionPage title="Library Bulk Checkout">
      <BulkCheckout />
    </LibrarySectionPage>
  );
}
