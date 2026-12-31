import type { Metadata, Viewport } from "next";
import { Figtree, Marcellus } from "next/font/google";
import { BrandLoader } from "@/brand/react/BrandLoader";
import { StoreProvider } from "@/components/StoreProvider";
import { store } from "@/lib/config";
import "./globals.css";

/* latin-ext carries the ₹ sign */
const figtree = Figtree({ subsets: ["latin", "latin-ext"], variable: "--font-figtree" });
const marcellus = Marcellus({ subsets: ["latin"], weight: "400", variable: "--font-marcellus" });

export const metadata: Metadata = {
  title: { default: `${store.name}: sarees, kurtas and everyday wear`, template: `%s | ${store.name}` },
  description: "Ethnic and everyday wear for the whole family, with clear delivery dates and easy returns.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${figtree.variable} ${marcellus.variable}`}>
      <body>
        <BrandLoader notUnder="/admin" landOn=".header .logo img" />
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
