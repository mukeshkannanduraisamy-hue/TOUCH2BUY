import type { Product, ProductPhoto } from "./types.ts";

/* Which pictures a product shows: its real / verified local editorial photos first,
   otherwise build-time sample drawings as fallback. */

type Pictured = Pick<Product, "id" | "name" | "category" | "photos" | "drawn">;

const NECK: Record<string, string> = { Sarees: "blouse and drape", Lehengas: "blouse", Trousers: "waistband", "Co-ord sets": "neckline", Dupattas: "top edge" };
const EDGE: Record<string, string> = { Sarees: "border at the hem", Lehengas: "border at the hem", Dupattas: "end border", Tops: "side and sleeve", "Co-ord sets": "trousers" };

export function picturesOf(p: Pictured, colour: string): ProductPhoto[] {
  if (p.photos?.length) return p.photos;
  if (!p.drawn) return [];
  const shade = colour.toLowerCase();
  const views = [["front", "front"], ["back", "back"], ["neck", NECK[p.category] ?? "neckline"], ["edge", EDGE[p.category] ?? "hem"], ["fabric", "fabric close-up"]];
  return views.map(([file, view]) => ({ src: `/samples/${p.id}-${shade}-${file}.svg`, alt: `${p.name} in ${shade}, ${view}. Sample drawing` }));
}
export const pictureOf = (p: Pictured, colour: string): ProductPhoto | undefined => picturesOf(p, colour)[0];

/** Verified campaign hero banners (original generated WebP photography). */
export const HERO_BANNERS = [
  {
    id: "traditional",
    kicker: "Traditional Indian Elegance",
    title: "Sarees for Pongal and weddings",
    body: "Handwoven Kanchipuram silk, Banarasi brocade, Chettinad checks and soft cotton weaves crafted for bright mornings and long evenings.",
    primaryCta: { label: "Shop sarees", href: "/shop?category=sarees" },
    secondaryCta: { label: "Explore wedding wear", href: "/shop?occasion=wedding" },
    photo: { src: "/editorial/hero_sarees_banner.webp", alt: "Nine handloom silk and cotton sarees hanging neatly from a studio rail in soft morning light" },
  },
  {
    id: "new-season",
    kicker: "New Season Collection",
    title: "Modern weaves for women, men & kids",
    body: "Breathable handloom linens, embroidered festive kurtas and coordinated family silhouettes designed for Indian climates.",
    primaryCta: { label: "Shop new arrivals", href: "/shop?sort=new" },
    secondaryCta: { label: "Browse all categories", href: "/categories" },
    photo: { src: "/editorial/hero_new_season.webp", alt: "Woman in sage linen kurta set and man in off-white cotton shirt standing in a sunlit architectural courtyard" },
  },
  {
    id: "everyday",
    kicker: "Everyday Fashion",
    title: "Easy cotton & linen staples",
    body: "Relaxed shirts, combed cotton tees, pocketed kurtas and crease-friendly palazzos built for daily rotation.",
    primaryCta: { label: "Shop everyday wear", href: "/shop?occasion=casual" },
    secondaryCta: { label: "View special offers", href: "/shop?discount=10" },
    photo: { src: "/editorial/hero_everyday_fashion.webp", alt: "Neatly folded stacks of indigo, ivory, olive, mustard, and terracotta cotton and linen garments on a stone bench" },
  },
] as const;

export const BANNER: ProductPhoto = HERO_BANNERS[0].photo;
export const BLOCK_PRINT: ProductPhoto = {
  src: "/editorial/blockprint_editorial_flatlay.webp",
  alt: "Indigo block-print co-ord set, rust wrap dress and cotton dupatta laid flat beside two carved wooden printing blocks",
};
