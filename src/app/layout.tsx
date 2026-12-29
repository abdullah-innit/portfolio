import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/barlow-condensed/900.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "./globals.css";

/**
 * Canonical production URL used for Open Graph / canonical metadata.
 * Set `NEXT_PUBLIC_SITE_URL` (e.g. https://portfolio.example.com) in the
 * hosting environment before building so links resolve to the live domain.
 */
function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "http://localhost:3000";
  try {
    return new URL(raw).origin;
  } catch {
    return "http://localhost:3000";
  }
}

const siteUrl = resolveSiteUrl();
const siteDescription =
  "An interactive 3D dressing-room portfolio for Abdullah, focused on AI agents, AI and machine learning, and software engineering. Explore projects in six lockers, a matchday table and a broadcast honours wall, with an accessible Quick Roster and non-WebGL fallback.";
const socialDescription =
  "Step inside a cinematic 3D dressing room: six project lockers, a matchday table of skills and tools, a broadcast honours wall, and a player tunnel to contact.";
const socialImage = {
  url: "/media/abdullah-portrait.webp",
  width: 960,
  height: 1280,
  alt: "Abdullah | AI Agents, AI & ML and Software Engineering",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Abdullah | Portfolio",
  description: siteDescription,
  applicationName: "Abdullah | Portfolio",
  authors: [{ name: "Abdullah" }],
  keywords: [
    "Abdullah",
    "portfolio",
    "software engineering",
    "AI agents",
    "AI and machine learning",
    "interactive 3D portfolio",
    "3D portfolio",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: "Abdullah | Portfolio",
    description: socialDescription,
    type: "website",
    url: "/",
    siteName: "Abdullah | Portfolio",
    locale: "en_US",
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Abdullah | Portfolio",
    description: socialDescription,
    images: ["/media/abdullah-portrait.webp"],
  },
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png", sizes: "256x256" },
      { url: "/apple-icon.png", type: "image/png", sizes: "180x180" },
    ],
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#040815",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Link className="skip-link" href="/?fallback=1">
          Skip the 3D room and open the accessible overview
        </Link>
        {children}
      </body>
    </html>
  );
}
