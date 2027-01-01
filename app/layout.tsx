import type { Metadata, Viewport } from "next";
import { Anek_Latin, Kalnia } from "next/font/google";
import { LogoShapes } from "@/components/Brand";
import { Intro } from "@/components/Intro";
import { StoreProvider } from "@/components/StoreProvider";
import { store } from "@/lib/config";
import "./globals.css";

/* Both have a width as well as a weight. latin-ext carries the ₹ sign. */
/* What stands in while they load is in styles/base.css, measured against the widths used here */
const anek = Anek_Latin({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-anek", adjustFontFallback: false });
const kalnia = Kalnia({ subsets: ["latin"], axes: ["wdth"], variable: "--font-kalnia", adjustFontFallback: false });

export const metadata: Metadata = {
  title: { default: `${store.name}: sarees, kurtas and everyday wear`, template: `%s | ${store.name}` },
  description: "Ethnic and everyday wear for the whole family, with clear delivery dates and easy returns.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${anek.variable} ${kalnia.variable}`} suppressHydrationWarning>
      <body>
        <LogoShapes />
        <Intro />
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
