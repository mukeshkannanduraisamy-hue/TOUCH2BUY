import type { Metadata, Viewport } from "next";
import { Figtree, Marcellus } from "next/font/google";
import { StoreProvider } from "@/components/StoreProvider";
import { Touch2BuyLoader } from "@/components/Touch2BuyLoader";
import { store } from "@/lib/config";
import "./globals.css";

/* latin-ext carries the ₹ sign */
const figtree = Figtree({ subsets: ["latin", "latin-ext"], variable: "--font-figtree" });
const marcellus = Marcellus({ subsets: ["latin"], weight: "400", variable: "--font-marcellus" });

export const metadata: Metadata = {
  title: { default: `${store.name} — Handloom Sarees, Kurtas & Indian Fashion`, template: `%s | ${store.name}` },
  description: "Explore handwoven silk sarees, cotton kurtis, men's ethnic wear, kids' festive outfits and handcrafted accessories with clear delivery dates and 7-day returns.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${figtree.variable} ${marcellus.variable}`}>
      <body>
        <Touch2BuyLoader theme="light" oncePerSession minDurationMs={850} maxDurationMs={2100} />
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
