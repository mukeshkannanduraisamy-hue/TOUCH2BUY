import type { MetadataRoute } from "next";
import { store } from "@/lib/config";

/** How the shop looks when someone puts it on the home screen of a phone. The colours come from styles/tokens.css, through next.config.ts. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: store.name, short_name: store.name, description: "Sarees, kurtas and everyday wear", start_url: "/", display: "standalone", lang: "en-IN",
    background_color: process.env.COLOUR_WHITE, theme_color: process.env.COLOUR_INK,
    icons: [192, 512].map((n) => ({ src: `/brand/png/app-icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png" })),
  };
}
