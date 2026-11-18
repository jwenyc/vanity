import type { Metadata, Viewport } from "next";
import { Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

// Body/UI text.
const bodySans = Plus_Jakarta_Sans({
  variable: "--font-body-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// Headings and the "Vanity" wordmark — a warmer, more editorial pairing
// than a single sans everywhere.
const headingSerif = Newsreader({
  variable: "--font-heading-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600"],
});

const siteUrl = "https://vanitysublets.com";
const title = "Vanity — NYC Sublets for Interns and New Grads";
const description =
  "A sublet marketplace connecting interns and new grads doing internships and first jobs in NYC, in any season.";

// Both themes are supported; the switch in the footer (and the head script)
// decide which one is active.
export const viewport: Viewport = {
  colorScheme: "light dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: "Vanity",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // The theme script below adds the dark class before React loads, so
      // the attribute differs from the server markup on purpose.
      suppressHydrationWarning
      className={`${bodySans.variable} ${headingSerif.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <SiteHeader />
        {children}
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  );
}
