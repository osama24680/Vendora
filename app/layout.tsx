import { Suspense } from "react";
import type { Metadata } from "next";
import { Fraunces, Inter, Sora } from "next/font/google";
import Features from "./_components/Features/Features";
import Footer from "./_components/Footer/Footer";
import Navbar from "./_components/Navbar/Navbar";
import AppToaster from "./_components/AppToaster/AppToaster";
import CompareBar from "./_components/Compare/CompareBar";
import MagnetCompare from "./_components/Compare/MagnetCompare";
import CartDrawer from "./_components/CartDrawer/CartDrawer";
import "./globals.css";
import { cn } from "@/lib/utils";
import Providers from "./_components/Providers";
import FittingRoom from "./_components/FittingRoom/FittingRoom";
import { baseOpenGraph, siteName, siteUrl } from "./seo";
// Vendora type pair: Sora for headings (geometric, confident),
// Inter for body text (very readable at small sizes)
const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
});
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});
// Fraunces (soft serif) is only for the home hero titles: the luxury touch
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600"],
});

const description =
  "Shop fashion, electronics and everyday essentials from top brands, with great prices and fast delivery.";

// Defaults for every page. app/opengraph-image.tsx adds the share image.
export const metadata: Metadata = {
  metadataBase: siteUrl, // turns "/opengraph-image" into a full https://... link
  title: "Vendora | Everything You Love, One Cart",
  description,
  applicationName: siteName,
  keywords: ["online shopping", "fashion", "electronics", "Egypt", "Vendora"],
  openGraph: {
    ...baseOpenGraph,
    title: "Vendora | Everything You Love, One Cart",
    description,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "font-sans",
        sora.variable,
        inter.variable,
        fraunces.variable,
      )}
    >
      <body className="min-h-screen bg-white font-sans text-gray-700 antialiased">
        <Providers>
          <Navbar />
          {children}
          <Features />
          <Footer />
          {/* CompareBar reads the URL (usePathname): with cacheComponents that
              must sit in <Suspense>, or the build can't prerender the pages */}
          <Suspense fallback={null}>
            <CompareBar />
          </Suspense>
          <MagnetCompare />
          <CartDrawer />
          <FittingRoom />
          <AppToaster />
        </Providers>
      </body>
    </html>
  );
}
