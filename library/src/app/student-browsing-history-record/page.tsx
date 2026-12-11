import type { Metadata } from "next";
import LibrarySectionPage from "../library-section-page";
import BorrowingRecord from "./borrowing-record";

export const metadata: Metadata = {
  title: "Borrowing Record | Library",
  description: "View a student's or staff member's borrowing history.",
};

export default function BorrowingRecordPage() {
  return (
    <LibrarySectionPage title="Borrowing Record">
      <BorrowingRecord />
    </LibrarySectionPage>
  );
}
