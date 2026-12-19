import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "amanharini — prototipe",
  description: "Prototipe awal amanharini untuk pengembangan dengan data sintetis.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
