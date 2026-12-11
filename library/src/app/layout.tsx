import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Manage Catalog | Library",
  description: "Search and manage the library catalog.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
