import PageHeader from "./page-header";
import ManageBuses from "./manage-buses/manage-buses";

export const metadata = {
  title: "Manage Bus Details | Transport Management",
};

export default function Home() {
  return (
    <>
      <PageHeader title="Manage Bus Details" currentPage="Manage Bus Details" />
      <ManageBuses />
    </>
  );
}
