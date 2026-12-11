import type { Metadata } from "next";
import PageHeader from "../page-header";
import BusBulkForm from "./bus-bulk-form";

export const metadata: Metadata = {
  title: "Bus Bulk Details | Transport Management",
};

export default function BusBulkPage() {
  return (
    <>
      <PageHeader
        title="Bus Bulk Details"
        currentPage="Bus Bulk Details"
        section={{ label: "Bus Details", href: "/" }}
      />
      <BusBulkForm />
    </>
  );
}
