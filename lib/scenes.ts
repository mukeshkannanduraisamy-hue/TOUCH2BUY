import { store } from "./config.ts";
import { departmentOf } from "./departments.ts";
import { parseSelection, runFilters } from "./filters.ts";
import { plural } from "./format.ts";
import { lowest } from "./menu.ts";
import { image } from "./pictures.ts";
import type { Product, ProductPhoto } from "./types.ts";

/* The photos that set a mood: the first screen, the categories, the occasions and the campaigns. They are free stock photos from Pexels (see docs/IMAGE_LIBRARY.md),
   and none of them claims to show something from the shop, so a shop with its own products shows them too. Words and prices are always written over them by the page.
   `at` is the part of the photo that stays in view when its frame has another shape, in percent across and down. */
export type Scene = ProductPhoto & { at?: string };
const scene = (name: string, alt: string, at?: string): Scene => ({ src: image(name), alt, ...(at && { at }) });

const inDepartment = (...names: string[]) => (p: Product) => names.includes(departmentOf(p.category)?.name ?? "");
const inCategory = (...names: string[]) => (p: Product) => names.includes(p.category);
const forOccasion = (name: string) => (p: Product) => p.occasions.includes(name);
const ofCloth = (...names: string[]) => (p: Product) => names.includes(p.fabric);

/* The first screen: one photo after another. Each one leads somewhere, and is left out while there is nothing there. */
type SlideRow = { id: string; name: string; title: string; button: string; href: string; has: (p: Product) => boolean; alt: string; /** Where the words stand on a wide screen. */ side?: "right" };
const SLIDES: SlideRow[] = [
  { id: "main", name: "Sarees", title: "Six yards of silk", button: "Shop sarees", href: "/shop?category=sarees", has: (p) => p.category === "Sarees" && p.fabric.startsWith("Silk"), alt: "Woman in a red silk saree with marigolds in her hair, on a balcony with paper kites behind her" },
  { id: "womens-fashion", name: "Women", title: "The long way home", button: "Shop women", href: "/shop?department=women", has: inDepartment("Women"), alt: "Woman in a sleeveless dark green dress against a sunlit peach wall" },
  { id: "mens-fashion", name: "Men", title: "Dressed up, a little", button: "Shop men", href: "/shop?department=men", has: inDepartment("Men"), alt: "Man in a red velvet blazer and a white T-shirt, holding his sunglasses" },
  { id: "festive-wear", name: "Weddings", title: "Stay for the last dance", button: "Shop weddings", href: "/shop?occasion=wedding", has: forOccasion("Wedding"), alt: "Laughing couple in wedding clothes in front of a green wall at night" },
  { id: "casual-wear", name: "Everyday", title: "Nothing planned", button: "Shop everyday", href: "/shop?occasion=casual", has: forOccasion("Casual"), alt: "Four friends in jeans and white tops walking across a lawn" },
  { id: "evening-wear", name: "Evenings", title: "Out after dark", button: "Shop party wear", href: "/shop?occasion=party", has: forOccasion("Party"), side: "right", alt: "Woman in a white evening gown with feather-like pieces, against black" },
];
export type Slide = Pick<SlideRow, "id" | "name" | "title" | "button" | "href" | "alt" | "side"> & { line: string; wide: string; tall: string };
/** The line under each headline is counted, so it is true for whatever the shop sells. */
export const slidesOf = (products: Product[]): Slide[] => SLIDES.flatMap(({ has, ...s }) => {
  const there = runFilters(products, parseSelection(Object.fromEntries(new URLSearchParams(s.href.slice(6))))).items;
  if (!there.some(has)) return [];
  const file = s.id === "main" ? "hero-main" : s.id;
  return [{ ...s, line: `${plural(there.length, "style", "styles")} from ${lowest(there)}${s.id === "main" ? `, in time for ${store.season}` : ""}.`, wide: image(`homepage/homepage-${file}`), tall: image(`mobile/homepage-${file}`) }];
});

/* Categories, by the name of the department or of the collection */
export const CATEGORY_PHOTO: Record<string, Scene> = {
  Women: scene("categories/category-womenswear", "Woman in a light blazer and wide trousers", "50% 20%"),
  Men: scene("categories/category-menswear", "Man in a brown blazer on a city street", "50% 20%"),
  Kids: scene("categories/category-kidswear", "Boy and girl laughing in cotton mundus"),
  Footwear: scene("categories/category-footwear", "Shoes"),
  Accessories: scene("categories/category-accessories", "Gold necklaces, bangles and sandals on cloth"),
  "Ethnic wear": scene("categories/category-ethnic-wear", "Four women in sarees and lehengas in a garden"),
  Casual: scene("categories/category-casual-wear", "Woman in light jeans and a white top with a large cloth bag"),
  Office: scene("categories/category-formal-wear", "Man in a white shirt and black trousers with his jacket over his shoulder"),
  Party: scene("categories/category-party-wear", "Woman in a black sequinned jacket"),
  New: scene("categories/category-new-arrivals", "Shirts in six colours on a clothes rail"),
};

export const OCCASION_PHOTO: Record<string, Scene> = {
  Wedding: scene("lifestyle/occasion-wedding", "Bride in an ivory and red saree and groom in a black bandhgala in the sun"),
  Festive: scene("lifestyle/occasion-festive", "Woman in a pink silk blouse holding a plate of lit clay lamps"),
  Office: scene("lifestyle/occasion-office", "Woman in a grey jacket and high-waist trousers in an office"),
  Casual: scene("lifestyle/occasion-casual", "Two friends laughing outdoors at sunset"),
  Party: scene("lifestyle/occasion-party", "Woman in a wine-red velvet gown and long gloves in an armchair"),
};

export const CLOTH_PHOTO: Record<string, Scene> = {
  Silk: scene("lifestyle/cloth-silk", "Folded silk brocade in red, purple and blue with gold motifs"),
  Cotton: scene("lifestyle/cloth-cotton", "Folded plain-weave cotton in white and blue"),
  Linen: scene("lifestyle/cloth-linen", "Undyed linen lying in soft folds"),
};

/* The head of each list. The names are the ones in the address. */
export const BAND_PHOTO: Record<string, Scene> = {
  all: scene("banners/banner-trending", "", "42% 40%"), new: scene("banners/banner-new-collection", "", "62% 50%"), sale: scene("banners/banner-end-of-season-sale", "", "45% 30%"),
  women: scene("banners/banner-women", "", "78% 40%"), men: scene("banners/banner-men", "", "50% 25%"), kids: scene("banners/banner-kids", "", "24% 40%"), accessories: scene("banners/banner-best-sellers-jewellery", "", "52% 60%"),
  sarees: scene("banners/banner-sarees", "", "60% 60%"), festive: scene("banners/banner-festive", "", "54% 40%"), wedding: scene("banners/banner-wedding", "", "66% 30%"), office: scene("banners/banner-office", "", "62% 20%"),
  casual: scene("banners/banner-casual", "", "52% 40%"), party: scene("banners/banner-party", "", "50% 20%"),
};

const link = (name: string, query: string, has: (p: Product) => boolean) => ({ name, href: `/shop?${query}`, has });
/* The campaigns on the home page. A line stays only while the shop has something for it, and a campaign only while it has two lines. */
export const CAMPAIGNS = {
  wedding: {
    photo: scene("campaigns/campaign-wedding", "Couple dancing at a wedding, she in a yellow and silver half saree"),
    links: [link("Silk sarees", "category=sarees&fabric=silk", (p) => p.category === "Sarees" && p.fabric === "Silk"), link("Lehengas", "category=lehengas", inCategory("Lehengas")), link("Men’s kurtas", "category=mens-kurtas", inCategory("Men’s kurtas")), link("Jewellery", "category=jewellery", inCategory("Jewellery"))],
  },
  family: {
    photo: scene("campaigns/campaign-festive-family", "Mother, daughter and father in festive clothes on a sofa, he with a present in his hands", "50% 30%"),
    phone: scene("mobile/campaign-festive-family", "Mother and daughter in festive clothes", "50% 20%"),
    links: [link("For her", "department=women&occasion=festive", (p) => inDepartment("Women")(p) && forOccasion("Festive")(p)), link("For him", "department=men&occasion=festive", (p) => inDepartment("Men")(p) && forOccasion("Festive")(p)), link("For the children", "department=kids&occasion=festive", (p) => inDepartment("Kids")(p) && forOccasion("Festive")(p))],
  },
  summer: { photo: scene("campaigns/campaign-summer", "Woman in a flowered dress and a straw hat in a meadow"), links: [link("Cotton", "fabric=cotton", ofCloth("Cotton")), link("Linen", "fabric=linen", ofCloth("Linen"))] },
  winter: { photo: scene("campaigns/campaign-winter", "Woman in a red flowered shawl and a wool coat in the snow"), links: [link("Velvet", "fabric=velvet", ofCloth("Velvet")), link("Denim", "fabric=denim", ofCloth("Denim")), link("Dupattas", "category=dupattas", inCategory("Dupattas"))] },
};
export const linksFor = (campaign: keyof typeof CAMPAIGNS, products: Product[]) => CAMPAIGNS[campaign].links.filter((l) => products.some(l.has)).map(({ name, href }) => ({ name, href }));
export const OFFERS_PHOTO = scene("campaigns/campaign-special-offers", "Woman holding up shopping bags in front of a pink wall");

/** One photo with several sample pieces in it: its shape, and where each piece is, in percent across and down. */
export const LINEN_EDIT = {
  photo: scene("homepage/homepage-linen-edit", "Man in a blue linen shirt and beige trousers in a field"), ratio: 1500 / 2250,
  spots: [{ id: "p36", colour: "Blue", x: 52, y: 58 }, { id: "p38", colour: "Beige", x: 50, y: 85 }],
};

export const MAKING = {
  loom: scene("lifestyle/weaver-at-the-loom", "Weaver pushing the shuttle frame of a handloom with coloured threads"),
  printing: scene("lifestyle/block-printing", "Man printing a blue cloth with a wooden block"),
  sarees: scene("lifestyle/mother-and-daughter", "Mother and daughter in sarees smiling at each other"),
  family: scene("lifestyle/family-laughing", "Father, son and mother laughing together"),
};
