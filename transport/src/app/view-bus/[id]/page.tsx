import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BusDetails from "./bus-details";

export const metadata: Metadata = {
  title: "Bus Details | Transport Management",
};

export const instant = false;

export default async function BusDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const busId = Number(id);
  if (!Number.isSafeInteger(busId) || busId < 1) notFound();

  return <BusDetails busId={busId} />;
}
