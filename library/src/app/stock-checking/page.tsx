import type { Metadata } from "next";
import LibrarySectionPage from "../library-section-page";
import StockChecking from "./stock-checking";

export const metadata: Metadata = {
  title: "Manage Stock Checking | Library",
  description: "Manage stock checks and reconcile scanned catalog items.",
};

export default function StockCheckingPage() {
  return (
    <LibrarySectionPage title="Manage Stock Checking">
      <StockChecking />
    </LibrarySectionPage>
  );
}
