import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://nishant-trivedi.online"),
  title: "Nishant Trivedi | Full-Stack Developer & Android Developer",
  description:
    "Nishant Trivedi is a software engineer and B.Tech CSE undergraduate from Lucknow, India, focused on full-stack web development, Android development, AI-powered applications, and scalable software systems.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "https://nishant-trivedi.online/",
    siteName: "Nishant Trivedi",
    title: "Nishant Trivedi | Full-Stack Developer & Android Developer",
    description:
      "Software engineer focused on full-stack development, Android applications, AI-powered products, and scalable software systems.",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nishant Trivedi | Full-Stack Developer & Android Developer",
    description:
      "Software engineer focused on full-stack development, Android applications, AI-powered products, and scalable software systems.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Nishant Trivedi",
  url: "https://nishant-trivedi.online/",
  jobTitle: "Full-Stack Developer & Android Developer",
  description:
    "Software engineer and B.Tech CSE undergraduate focused on full-stack web development, Android development, AI-powered applications, and scalable software systems.",
  sameAs: ["https://github.com/Nish0178"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd),
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
