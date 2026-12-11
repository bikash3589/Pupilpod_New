import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "../../page-header";
import AddBusForm from "../../add-bus/add-bus-form";

export const metadata: Metadata = {
  title: "Edit Bus | Transport Management",
};

export const instant = false;

export default async function EditBusPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const busId = Number(id);
  if (!Number.isSafeInteger(busId) || busId < 1) notFound();

  return (
    <>
      <PageHeader
        title="Edit Bus"
        currentPage="Edit Bus"
        section={{ label: "Manage Bus", href: "/" }}
      />
      <AddBusForm busId={busId} />
    </>
  );
}
