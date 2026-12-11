import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Transport Management",
  description: "Manage buses and review transport routes and members.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
