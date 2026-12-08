import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { siteConfig } from "@/lib/config";
import CookieConsent from "@/components/CookieConsent";
import Navbar from "@/components/Navbar";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#141414" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: `${siteConfig.name} - ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  icons: {
    icon: [
      { url: "/icon", sizes: "96x96", type: "image/png" },
      { url: "/favicon.ico", sizes: "48x48" },
    ],
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
  },
  authors: [{ name: siteConfig.name, url: siteConfig.siteUrl }],
  creator: siteConfig.name,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.siteUrl,
    title: `${siteConfig.name} - World Time Difference & Interactive Map`,
    description: siteConfig.description,
    siteName: siteConfig.name,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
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
  return (
    <html lang="en" className="overflow-x-hidden" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("timebridge-theme");var d=t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.classList.add("dark");else document.documentElement.classList.remove("dark");}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col overflow-x-hidden bg-white dark:bg-[#141414] text-[#222222] dark:text-[#f5f5f5] antialiased selection:bg-[#E85D4E] selection:text-white">
        {/* Responsive Top Bar with Mobile Navigation Drawer */}
        <Navbar />

        {/* Main Viewport Content */}
        <main className="flex-1 w-full flex flex-col">
          {children}
        </main>

        {/* Short Footer (3 columns, small grey text) */}
        <footer className="w-full border-t border-[#E5E5E5] dark:border-[#262626] bg-white dark:bg-[#141414] py-8 text-xs text-[#6B6B6B] dark:text-[#888888]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
              <div>
                <p className="font-semibold text-[#222222] dark:text-white mb-2">
                  {siteConfig.name}
                </p>
                <p className="leading-relaxed text-[11px] max-w-xs">
                  World time difference tool with interactive solar terminator map,
                  12-month DST swing charts, and minute-accurate calling hours.
                </p>
              </div>

              <div>
                <p className="font-semibold text-[#222222] dark:text-white mb-2">
                  Popular corridors
                </p>
                <ul className="space-y-2 text-xs">
                  <li>
                    <Link href="/time-difference/new-york-to-london" className="hover:text-[#222] dark:hover:text-white hover:underline py-1 inline-block">
                      New York to London time
                    </Link>
                  </li>
                  <li>
                    <Link href="/time-difference/london-to-tokyo" className="hover:text-[#222] dark:hover:text-white hover:underline py-1 inline-block">
                      London to Tokyo time
                    </Link>
                  </li>
                  <li>
                    <Link href="/time-difference/united-states-to-united-kingdom" className="hover:text-[#222] dark:hover:text-white hover:underline py-1 inline-block">
                      USA to UK time
                    </Link>
                  </li>
                  <li>
                    <Link href="/time-difference/sydney-to-los-angeles" className="hover:text-[#222] dark:hover:text-white hover:underline py-1 inline-block">
                      Sydney to Los Angeles time
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-semibold text-[#222222] dark:text-white mb-2">
                  Information
                </p>
                <ul className="space-y-2 text-xs">
                  <li>
                    <Link href="/converter" className="hover:text-[#222] dark:hover:text-white hover:underline py-1 inline-block">
                      Converter
                    </Link>
                  </li>
                  <li>
                    <Link href="/shift-converter" className="hover:text-[#222] dark:hover:text-white hover:underline py-1 inline-block">
                      Shift converter
                    </Link>
                  </li>
                  <li>
                    <Link href="/event" className="hover:text-[#222] dark:hover:text-white hover:underline py-1 inline-block">
                      Share event
                    </Link>
                  </li>
                  <li>
                    <Link href="/about" className="hover:text-[#222] dark:hover:text-white hover:underline py-1 inline-block">
                      About
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="hover:text-[#222] dark:hover:text-white hover:underline py-1 inline-block">
                      Contact
                    </Link>
                  </li>
                  <li>
                    <Link href="/privacy-policy" className="hover:text-[#222] dark:hover:text-white hover:underline py-1 inline-block">
                      Privacy policy
                    </Link>
                  </li>
                  <li>
                    <Link href="/terms" className="hover:text-[#222] dark:hover:text-white hover:underline py-1 inline-block">
                      Terms of service
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5E5E5] dark:border-[#262626] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px]">
              <p>&copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</p>
              <p>
                Suggest a missing city or feedback:{" "}
                {siteConfig.contactEmail ? (
                  <a
                    href={`mailto:${siteConfig.contactEmail}?subject=Add%20City%20Suggestion%20or%20Feedback`}
                    className="text-[#E85D4E] hover:underline font-semibold"
                  >
                    {siteConfig.contactEmail}
                  </a>
                ) : (
                  <Link href="/contact" className="text-[#E85D4E] hover:underline font-semibold">
                    Contact form &amp; feedback
                  </Link>
                )}
              </p>
              <p>
                Data:{" "}
                <a href="https://www.iana.org/time-zones" target="_blank" rel="noopener noreferrer" className="hover:underline">IANA</a> ·{" "}
                {(process.env.WEATHER_API_KEY || process.env.OPENMETEO_COMMERCIAL_KEY || process.env.OPEN_METEO_API_KEY) ? (
                  <>
                    <a href="https://open-meteo.com" target="_blank" rel="noopener noreferrer" className="hover:underline">Open-Meteo</a> ·{" "}
                  </>
                ) : null}
                <a href="https://date.nager.at" target="_blank" rel="noopener noreferrer" className="hover:underline">Nager.Date</a> ·{" "}
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="hover:underline">OpenStreetMap</a>
              </p>
            </div>
          </div>
        </footer>

        <CookieConsent />
      </body>
    </html>
  );
}
