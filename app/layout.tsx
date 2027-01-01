import type { Metadata, Viewport } from "next";
import { Anek_Latin } from "next/font/google";
import localFont from "next/font/local";
import { LogoShapes } from "@/components/Brand";
import { Intro } from "@/components/Intro";
import { StoreProvider } from "@/components/StoreProvider";
import { store } from "@/lib/config";
import { searchOpen, shared, siteUrl } from "@/lib/site";
import "./globals.css";

/* What stands in while they load is in styles/base.css, measured against the widths used here */
const anek = Anek_Latin({ subsets: ["latin"], variable: "--font-anek", adjustFontFallback: false });
/* Only what is used: the headings' typeface in its one weight, and the sign for rupees, which would otherwise bring a whole second file */
const rupee = localFont({ src: "../brand/fonts/anek-rupee.woff2", weight: "400 600", variable: "--font-rupee", adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+20B9" }] });
const kalnia = localFont({ src: "../brand/fonts/kalnia-400.woff2", weight: "400", variable: "--font-kalnia", adjustFontFallback: false, declarations: [{ prop: "font-stretch", value: "100% 125%" }] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${store.name}: sarees, kurtas and everyday wear`, template: `%s | ${store.name}` },
  description: "Ethnic and everyday wear for the whole family, with clear delivery dates and easy returns.",
  openGraph: shared(),
  twitter: { card: "summary_large_image" },
  ...(!searchOpen && { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: process.env.COLOUR_INK };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${anek.variable} ${rupee.variable} ${kalnia.variable}`} suppressHydrationWarning>
      <body>
        <LogoShapes />
        <Intro />
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
