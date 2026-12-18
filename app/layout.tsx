import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AiAssistantModal } from "@/components/AiAssistantModal";
import { AuthProvider } from "@/context/AuthContext";
import {
  GITHUB_PROFILE_URL,
  LINKEDIN_PROFILE_URL,
  PRIMARY_PORTFOLIO_URL,
  SITE_URL,
  X_PROFILE_URL,
} from "@/lib/site";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  title: {
    default: "Manthan Ank — Full-Stack Engineer & SaaS Architect",
    template: "%s | Manthan Ank",
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
  },
  description:
    "Portfolio and technical showcase of 12 modern full-stack, AI, and web publishing projects built with Next.js 15, Astro, TypeScript, PostgreSQL, Stripe, WebSockets, and Gemini/OpenAI APIs.",
  keywords: [
    "Full-Stack Engineer",
    "Next.js 15",
    "TypeScript",
    "PostgreSQL",
    "Stripe",
    "SaaS Architecture",
    "Prisma",
    "WebSockets",
    "RAG",
    "OpenAI",
  ],
  authors: [{ name: "Manthan Ankolekar", url: PRIMARY_PORTFOLIO_URL }],
  creator: "Manthan Ankolekar",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Manthan Ank Portfolio CMS",
    title: "Manthan Ank — Full-Stack Engineer & SaaS Architect",
    description:
      "Explore 12 production-grade web applications, technical deep-dives, and system designs.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Manthan Ank — Full-Stack Engineer Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Manthan Ank — Full-Stack Engineer",
    description:
      "12 modern full-stack web applications built with Next.js, TypeScript, PostgreSQL, Stripe, and AI.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Manthan Ankolekar",
    alternateName: "Manthan Ank",
    url: PRIMARY_PORTFOLIO_URL,
    jobTitle: "Full-Stack Software Engineer",
    sameAs: [
      PRIMARY_PORTFOLIO_URL,
      GITHUB_PROFILE_URL,
      X_PROFILE_URL,
      LINKEDIN_PROFILE_URL,
    ],
    knowsAbout: [
      "Next.js",
      "TypeScript",
      "React",
      "PostgreSQL",
      "Prisma",
      "Stripe",
      "WebSockets",
      "Artificial Intelligence",
      "System Architecture",
    ],
  };

  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-slate-950 text-slate-100 antialiased selection:bg-indigo-500 selection:text-white">
        <AuthProvider>
          <Navbar />
          <main className="flex-grow">{children}</main>
          <Footer />
          <AiAssistantModal />
        </AuthProvider>
      </body>
    </html>
  );
}
