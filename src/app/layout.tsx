import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "amanharini — A little good, every day.",
  description: "Prototipe awal amanharini untuk pengembangan dengan data sintetis.",
  robots: { index: false, follow: false },
  icons: {
    icon: "/assets/brand/amanharini-favicon.svg",
    apple: "/assets/brand/apple-touch-icon.png",
  },
  openGraph: {
    title: "amanharini — A little good, every day.",
    description: "Rooted in love. Built on trust. Growing through reflection.",
    images: [
      {
        url: "/assets/brand/amanharini-og-image.png",
        width: 1200,
        height: 630,
        alt: "amanharini — A little good, every day.",
      },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${plusJakartaSans.variable} ${cormorantGaramond.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
