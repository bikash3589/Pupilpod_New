import type { Metadata } from "next";
import LibrarySectionPage from "../library-section-page";
import Circulation from "./circulation";

export const metadata: Metadata = {
  title: "Circulation | Library",
  description: "Search library items and view their circulation status.",
};

export default function CirculationPage() {
  return (
    <LibrarySectionPage title="Circulation">
      <Circulation />
    </LibrarySectionPage>
  );
}
