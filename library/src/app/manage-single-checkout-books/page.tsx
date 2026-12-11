import type { Metadata } from "next";
import LibrarySectionPage from "../library-section-page";
import SingleCheckout from "./single-checkout";

export const metadata: Metadata = {
  title: "Library Single Checkout | Library",
  description: "Check out one library item to a student or staff member.",
};

export default function ManageSingleCheckoutBooksPage() {
  return (
    <LibrarySectionPage title="Library Single Checkout">
      <SingleCheckout />
    </LibrarySectionPage>
  );
}
