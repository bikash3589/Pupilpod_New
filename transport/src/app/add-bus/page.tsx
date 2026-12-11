import type { Metadata } from "next";
import PageHeader from "../page-header";
import AddBusForm from "./add-bus-form";

export const metadata: Metadata = {
  title: "Add Bus Details | Transport Management",
};

export default function AddBusPage() {
  return (
    <>
      <PageHeader
        title="Add Bus Details"
        currentPage="Add Bus Details"
        section={{ label: "Bus Details", href: "/" }}
      />
      <AddBusForm />
    </>
  );
}
