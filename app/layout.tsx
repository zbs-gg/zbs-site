import type { Metadata } from "next";
import { Fragment_Mono, Instrument_Serif } from "next/font/google";
import { SITE_META } from "@/lib/site-meta";
import "./globals.css";

const fragmentMono = Fragment_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mono",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const TITLE = "ZBS GG | Local-First Memory and Tools for AI Agents";
const DESCRIPTION =
  "ZBS GG LLC builds local-first tools for AI agents: Pulse memory, ZBS Eye for macOS, ZBS Researcher, the ZBS Index catalog, and open Emo.Bench benchmarks.";
const TWITTER_DESCRIPTION =
  "Local-first memory, macOS capture, and agent harness tools by ZBS GG LLC. Try the live Pulse + Atlas sandbox at zbs.gg/app.";

export const metadata: Metadata = {
  metadataBase: new URL("https://zbs.gg"),
  title: {
    default: TITLE,
    template: "%s · ZBS GG",
  },
  description: DESCRIPTION,
  keywords: [
    "AI agent memory",
    "state-aware retrieval",
    "local-first AI",
    "MCP memory server",
    "Pulse",
    "ZBS Eye",
    "ZBS Researcher",
    "ZBS Index",
    "Harness Doctor",
    "ZBS GG LLC",
  ],
  authors: [{ name: SITE_META.founder.name, url: SITE_META.founder.links.githubPersonal }],
  creator: SITE_META.founder.name,
  applicationName: SITE_META.brandName,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://zbs.gg",
    siteName: SITE_META.legalName,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: TWITTER_DESCRIPTION,
    creator: "@nikshilov",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "https://zbs.gg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${fragmentMono.variable} ${instrumentSerif.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
