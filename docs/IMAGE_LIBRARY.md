# Image library

The stock photos in the shop: where each one comes from, who took it, what may be done with it, and which sample product it stands in for. A test compares this list with the folder `public/images`, so a photo that is not listed here, or a line without a photo, makes the tests fail.

There are 89 files, cut from 51 photos. All of them are real photographs. They took the place of the 27 drawings. The other 18 samples and the mood pictures of the home page were made with AI, see [ASSET_GUIDE.md](ASSET_GUIDE.md).

## Licence, the same for every photo

| | |
| --- | --- |
| Platform | [Pexels](https://www.pexels.com) |
| Licence | [Pexels licence](https://www.pexels.com/license/) |
| Commercial use | Allowed |
| Naming the photographer | Not required. The names are kept here anyway. |
| Changing the photo | Allowed |
| Not allowed | Showing people in a bad light or in a way that offends, suggesting that the people or brands in a photo recommend the shop, selling the photos as they are, offering them on another stock photo site, using them as part of a trademark |

How this was checked, and what still needs a person:

- Pexels shows a check for robots to automatic visitors, so its pages could not be opened from here, and nothing was done to get around that. The licence above is what a web search returned from the licence page, the [terms](https://www.pexels.com/terms-of-service/) and the [help page on commercial use](https://help.pexels.com/hc/en-us/articles/360042295214-Can-I-use-the-photos-and-videos-for-a-commercial-project). **Read the licence page once yourself before the shop starts selling.**
- Each photo was found as a single photo page on Pexels through a web search, with its own title and address. It was downloaded from Pexels' own picture server at its original size.
- The help page says that commercial use can need the consent of the people shown, and Pexels does not promise that every photographer has it. A shop front is commercial use. The lowest risk is to replace these photos with your own over time, and first those of people next to a product.
- The name of the photographer comes from the photo file or from the search result. Where neither gave one, it says "not confirmed". The page behind the link shows it.
- Photos with the name or logo of a brand on the clothes were left out.

## What they are, and what they are not

- They stand in for 27 of the 45 sample products. They show clothes like the sample, never an item in stock. The product page and the quick view say "Stock photos from Pexels, standing in for the product", and every description for screen readers ends in "Stock photo". The names, colours and descriptions of these samples were written to fit the photos. The moment a product has its own photos, those are shown instead.
- A view called "close-up" is usually a closer crop of the same photo, not a second photo. Back and side views exist only where the photographer took one.

## What was changed in the photos

- All were cropped, scaled down, converted to sRGB and saved as WebP. The data inside the files (camera, place, contact details of photographers) was taken out. Colours were not changed.
- People were not retouched.

The originals are not kept in Git, because of their size. Each one can be downloaded again from its page, and the crop is written in the table below: the centre across and down and the height, in percent of the original.

## The photos

| Photo on Pexels | Number | Photographer | Files |
| --- | --- | --- | --- |
| [Man in Beige Dress Shirt and Black Pants](https://www.pexels.com/photo/man-in-beige-dress-shirt-and-black-pants-4295983/) | 4295983 | Rincool Thakkar | 2 |
| [Gold Sling Bag Covered With Diamond Stones](https://www.pexels.com/photo/gold-sling-bag-covered-with-diamond-stones-4627902/) | 4627902 | Elias Manuel | 2 |
| [Girl in White Dress Standing on Green Grass Field](https://www.pexels.com/photo/girl-in-white-dress-standing-on-green-grass-field-5616551/) | 5616551 | Olga Dimenshtein | 2 |
| [A Man in Beige Kurta](https://www.pexels.com/photo/a-man-in-beige-kurta-5938772/) | 5938772 | not confirmed | 2 |
| [Eco Shopping Bag on White Background](https://www.pexels.com/photo/eco-shopping-bag-on-white-background-7289666/) | 7289666 | not confirmed | 2 |
| [Woman in Dress Shirt Leaning on Black Wall while Looking at Camera](https://www.pexels.com/photo/woman-in-dress-shirt-leaning-on-black-wall-while-looking-at-camera-7682241/) | 7682241 | not confirmed | 2 |
| [Confident Woman in White Dress Shirt Leaning on Black Wall](https://www.pexels.com/photo/confident-woman-in-white-dress-shirt-leaning-on-black-wall-7682252/) | 7682252 | not confirmed | 1 |
| [A Woman in Dress Shirt and Black Pants](https://www.pexels.com/photo/a-woman-in-dress-shirt-and-black-pants-7752438/) | 7752438 | not confirmed | 2 |
| [A Man in White Shirt Standing](https://www.pexels.com/photo/a-man-in-white-shirt-standing-8217507/) | 8217507 | not confirmed | 2 |
| [Cute Young Girl in Floral Dress](https://www.pexels.com/photo/cute-young-girl-in-floral-dress-8385866/) | 8385866 | not confirmed | 2 |
| [Woman Wearing White Long Sleeves with Laces](https://www.pexels.com/photo/woman-wearing-white-long-sleeves-with-laces-8452066/) | 8452066 | Vlada Karpovich | 2 |
| [Man Wearing a Traditional Black Kurta](https://www.pexels.com/photo/man-wearing-a-traditional-black-kurta-8770930/) | 8770930 | Gustavo Fring (the file itself names Taras Chaban) | 2 |
| [A Woman Wearing a White Long Sleeved Shirt and Wide Leg Pants](https://www.pexels.com/photo/a-woman-wearing-a-white-long-sleeved-shirt-and-wide-leg-pants-9489467/) | 9489467 | not confirmed | 2 |
| [Man in Black Crew Neck Long Sleeve Shirt](https://www.pexels.com/photo/man-in-black-crew-neck-long-sleeve-shirt-9558577/) | 9558577 | MART PRODUCTION | 1 |
| [Man in Black Crew Neck T-shirt Holding White Metal Bar](https://www.pexels.com/photo/man-in-black-crew-neck-t-shirt-holding-white-metal-bar-9558581/) | 9558581 | MART PRODUCTION | 1 |
| [A Cotton Tote Bag with Flowers and Leaves Design](https://www.pexels.com/photo/a-cotton-tote-bag-with-flowers-and-leaves-design-9587440/) | 9587440 | not confirmed | 2 |
| [A Woman Wearing Gold Dress and Jewelries](https://www.pexels.com/photo/a-woman-wearing-gold-dress-and-jewelries-11826231/) | 11826231 | not confirmed | 1 |
| [A Woman in Gold Saree Dress](https://www.pexels.com/photo/a-woman-in-gold-saree-dress-12089493/) | 12089493 | not confirmed | 2 |
| [A Woman in Traditional Indian Clothing](https://www.pexels.com/photo/a-woman-in-traditional-indian-clothing-12531652/) | 12531652 | not confirmed | 2 |
| [A Woman Wearing Lehenga Standing while Posing at the Camera](https://www.pexels.com/photo/a-woman-wearing-lehenga-standing-while-posing-at-the-camera-13156196/) | 13156196 | not confirmed | 1 |
| [A Woman in Traditional Dress Standing while Looking Afar](https://www.pexels.com/photo/a-woman-in-traditional-dress-standing-while-looking-afar-13156202/) | 13156202 | not confirmed | 2 |
| [A Man in Printed Shirt Standing on the Beach Shore](https://www.pexels.com/photo/a-man-in-printed-shirt-standing-on-the-beach-shore-13287851/) | 13287851 | not confirmed | 2 |
| [Woman in Pink Sutra Set](https://www.pexels.com/photo/woman-in-pink-sutra-set-14975739/) | 14975739 | not confirmed | 2 |
| [Woman Wearing White Dress Shirt and Gray Pants](https://www.pexels.com/photo/woman-wearing-white-dress-shirt-and-gray-pants-15221657/) | 15221657 | Igor Murashko | 2 |
| [Beautiful Woman in a Black Dress](https://www.pexels.com/photo/beautiful-woman-in-a-black-dress-15651163/) | 15651163 | not confirmed | 2 |
| [Man Wearing a Shirt and Beige Trousers Holding Straw in a Field in a S…](https://www.pexels.com/photo/man-wearing-a-shirt-and-beige-trousers-holding-straw-in-a-field-in-a-summer-afternoon-15906266/) | 15906266 | not confirmed | 2 |
| [Man Wearing a Shirt and Trousers Standing in a Field in a Summer After…](https://www.pexels.com/photo/man-wearing-a-shirt-and-trousers-standing-in-a-field-in-a-summer-afternoon-15906267/) | 15906267 | not confirmed | 3 |
| [Young Man Wearing a Kurta and Standing in front of a Mausoleum](https://www.pexels.com/photo/young-man-wearing-a-kurta-and-standing-in-front-of-a-mausoleum-16911729/) | 16911729 | not confirmed | 1 |
| [A Young Boy in a Traditional Outfit Posing in Studio](https://www.pexels.com/photo/a-young-boy-in-a-traditional-outfit-posing-in-studio-17015449/) | 17015449 | Deepshikha Sinha | 2 |
| [Portrait of Man in Traditional Clothing](https://www.pexels.com/photo/portrait-of-man-in-traditional-clothing-17261590/) | 17261590 | Kumkum Weddings | 2 |
| [Traditional Jewelry](https://www.pexels.com/photo/traditional-jewelry-17501823/) | 17501823 | not confirmed | 2 |
| [Portrait of Man in White Clothes](https://www.pexels.com/photo/portrait-of-man-in-white-clothes-18059035/) | 18059035 | Arain | 2 |
| [Girl Standing in Orange Ornate Lehenga against Altar](https://www.pexels.com/photo/girl-standing-in-orange-ornate-lehenga-against-altar-18983042/) | 18983042 | Bharat Kachave | 2 |
| [Smiling Girl in Red Ornate Lehenga beside Altar](https://www.pexels.com/photo/smiling-girl-in-red-ornate-lehenga-beside-altar-18983063/) | 18983063 | Bharat Kachave | 2 |
| [Studio Shot of a Woman in a Trendy Casual Outfit](https://www.pexels.com/photo/studio-shot-of-a-woman-in-a-trendy-casual-outfit-19456438/) | 19456438 | not confirmed | 2 |
| [Studio Shot of a Woman Wearing an Embroidered Kurta and Dupatta Set](https://www.pexels.com/photo/studio-shot-of-a-woman-wearing-an-embroidered-kurta-and-dupatta-set-20791992/) | 20791992 | not confirmed | 1 |
| [Studio Shot of a Woman Wearing an Embroidered Kurta and Dupatta Set](https://www.pexels.com/photo/studio-shot-of-a-woman-wearing-an-embroidered-kurta-and-dupatta-set-20792010/) | 20792010 | Muneeb Malhotra | 1 |
| [Elegant Woman Wearing an Embroidered Kurta and Dupatta Set](https://www.pexels.com/photo/elegant-woman-wearing-an-embroidered-kurta-and-dupatta-set-20792015/) | 20792015 | Muneeb Malhotra | 2 |
| [Portrait of a Little Boy in a Striped T-shirt](https://www.pexels.com/photo/portrait-of-a-little-boy-in-a-striped-t-shirt-22484333/) | 22484333 | Lucretius Mooka | 1 |
| [Model in a Blue Choli Blouse and Lehenga Skirt](https://www.pexels.com/photo/model-in-a-blue-choli-blouse-and-lehenga-skirt-24425140/) | 24425140 | not confirmed | 3 |
| [A Little Girl in a White Dress Standing on the Gras](https://www.pexels.com/photo/a-little-girl-in-a-white-dress-standing-in-the-grass-28237360/) | 28237360 | not confirmed | 1 |
| [Elegant Gold Jhumka Earrings on White Fabric](https://www.pexels.com/photo/elegant-gold-jhumka-earrings-on-white-fabric-29415954/) | 29415954 | not confirmed | 2 |
| [Casual Kid's Fashion in Studio Setting](https://www.pexels.com/photo/casual-kid-s-fashion-in-studio-setting-30683099/) | 30683099 | not confirmed | 1 |
| [Elegant Indian Woman in Traditional Attire](https://www.pexels.com/photo/elegant-indian-woman-in-traditional-attire-31861623/) | 31861623 | not confirmed | 1 |
| [Indian Man in Traditional Yellow Kurta Portrait](https://www.pexels.com/photo/indian-man-in-traditional-yellow-kurta-portrait-34423730/) | 34423730 | not confirmed | 1 |
| [Portrait of a Man in Traditional Indian Attire](https://www.pexels.com/photo/portrait-of-a-man-in-traditional-indian-attire-34423743/) | 34423743 | not confirmed | 1 |
| [Indian Man Posing in Bright Yellow Kurta](https://www.pexels.com/photo/indian-man-posing-in-bright-yellow-kurta-34423747/) | 34423747 | not confirmed | 1 |
| [Portrait of Man in White Shirt Outdoors](https://www.pexels.com/photo/portrait-of-man-in-white-shirt-outdoors-38236615/) | 38236615 | not confirmed | 2 |
| [Summer Fashion: Green Ribbed Top on White Background](https://www.pexels.com/photo/summer-fashion-green-ribbed-top-on-white-background-39457694/) | 39457694 | Engin Akyurt | 2 |
| [Stylish Women's Casual White Top Fashion Look](https://www.pexels.com/photo/stylish-women-s-casual-white-top-fashion-look-39457741/) | 39457741 | Engin Akyurt | 2 |
| [Elegant Fashion Portrait in Neutral Tones](https://www.pexels.com/photo/elegant-fashion-portrait-in-neutral-tones-41116060/) | 41116060 | Snipressshots | 2 |

## Where each file is used

The files are in `public/images`. All of them are demonstration pictures, none shows an actual product.

| File | Sample product | Colour or view | Photo | Crop | Size |
| --- | --- | --- | --- | --- | --- |
| `products/p10-mirror-work-lehenga-teal.webp` | Mirror-work lehenga set with net dupatta |  | [24425140](https://www.pexels.com/photo/model-in-a-blue-choli-blouse-and-lehenga-skirt-24425140/) | 50, 50, 100 | 1080 × 1440 |
| `products/p10-mirror-work-lehenga-teal-detail.webp` | Mirror-work lehenga set with net dupatta | close-up | [24425140](https://www.pexels.com/photo/model-in-a-blue-choli-blouse-and-lehenga-skirt-24425140/) | 50, 25, 40 | 900 × 1200 |
| `products/p10-mirror-work-lehenga-teal-hem.webp` | Mirror-work lehenga set with net dupatta | the hem | [24425140](https://www.pexels.com/photo/model-in-a-blue-choli-blouse-and-lehenga-skirt-24425140/) | 50, 80, 36 | 810 × 1080 |
| `products/p11-block-print-lehenga-ivory.webp` | Block-print cotton lehenga with crop blouse |  | [13156202](https://www.pexels.com/photo/a-woman-in-traditional-dress-standing-while-looking-afar-13156202/) | 50, 49, 88 | 1080 × 1440 |
| `products/p11-block-print-lehenga-ivory-2.webp` | Block-print cotton lehenga with crop blouse | another view | [13156196](https://www.pexels.com/photo/a-woman-wearing-lehenga-standing-while-posing-at-the-camera-13156196/) | 55, 54, 78 | 1080 × 1440 |
| `products/p11-block-print-lehenga-ivory-detail.webp` | Block-print cotton lehenga with crop blouse | close-up | [13156202](https://www.pexels.com/photo/a-woman-in-traditional-dress-standing-while-looking-afar-13156202/) | 50, 70, 30 | 1080 × 1440 |
| `products/p13-tiered-cotton-dress-white.webp` | Tiered cotton midi dress |  | [5616551](https://www.pexels.com/photo/girl-in-white-dress-standing-on-green-grass-field-5616551/) | 45, 53, 76 | 1080 × 1440 |
| `products/p13-tiered-cotton-dress-white-detail.webp` | Tiered cotton midi dress | close-up | [5616551](https://www.pexels.com/photo/girl-in-white-dress-standing-on-green-grass-field-5616551/) | 40, 40, 34 | 892 × 1190 |
| `products/p16-fitted-midi-dress-black.webp` | Fitted midi dress with wide straps |  | [15651163](https://www.pexels.com/photo/beautiful-woman-in-a-black-dress-15651163/) | 50, 50, 98 | 1080 × 1440 |
| `products/p16-fitted-midi-dress-black-detail.webp` | Fitted midi dress with wide straps | close-up | [15651163](https://www.pexels.com/photo/beautiful-woman-in-a-black-dress-15651163/) | 50, 32, 40 | 1080 × 1440 |
| `products/p17-oversized-poplin-shirt-white.webp` | Oversized poplin shirt |  | [7682241](https://www.pexels.com/photo/woman-in-dress-shirt-leaning-on-black-wall-while-looking-at-camera-7682241/) | 45, 55, 82 | 1080 × 1440 |
| `products/p17-oversized-poplin-shirt-white-2.webp` | Oversized poplin shirt | another view | [7682252](https://www.pexels.com/photo/confident-woman-in-white-dress-shirt-leaning-on-black-wall-7682252/) | 58, 62, 70 | 1080 × 1440 |
| `products/p17-oversized-poplin-shirt-white-detail.webp` | Oversized poplin shirt | close-up | [7682241](https://www.pexels.com/photo/woman-in-dress-shirt-leaning-on-black-wall-while-looking-at-camera-7682241/) | 45, 48, 34 | 1080 × 1440 |
| `products/p18-rib-knit-top-sage.webp` | Strappy rib-knit top |  | [39457694](https://www.pexels.com/photo/summer-fashion-green-ribbed-top-on-white-background-39457694/) | 50, 50, 88 | 1080 × 1440 |
| `products/p18-rib-knit-top-sage-detail.webp` | Strappy rib-knit top | close-up | [39457694](https://www.pexels.com/photo/summer-fashion-green-ribbed-top-on-white-background-39457694/) | 45, 55, 36 | 1080 × 1440 |
| `products/p19-schiffli-blouse-white.webp` | Schiffli cotton blouse |  | [8452066](https://www.pexels.com/photo/woman-wearing-white-long-sleeves-with-laces-8452066/) | 50, 55, 88 | 1080 × 1440 |
| `products/p19-schiffli-blouse-white-detail.webp` | Schiffli cotton blouse | close-up | [8452066](https://www.pexels.com/photo/woman-wearing-white-long-sleeves-with-laces-8452066/) | 70, 75, 34 | 1080 × 1440 |
| `products/p21-wide-leg-trousers-ivory.webp` | Wide-leg cotton trousers |  | [9489467](https://www.pexels.com/photo/a-woman-wearing-a-white-long-sleeved-shirt-and-wide-leg-pants-9489467/) | 50, 58, 84 | 1080 × 1440 |
| `products/p21-wide-leg-trousers-ivory-detail.webp` | Wide-leg cotton trousers | close-up | [9489467](https://www.pexels.com/photo/a-woman-wearing-a-white-long-sleeved-shirt-and-wide-leg-pants-9489467/) | 57, 55, 36 | 1080 × 1440 |
| `products/p21-wide-leg-trousers-beige-back.webp` | Wide-leg cotton trousers | seen from behind | [39457741](https://www.pexels.com/photo/stylish-women-s-casual-white-top-fashion-look-39457741/) | 50, 55, 86 | 1080 × 1440 |
| `products/p21-wide-leg-trousers-beige-detail.webp` | Wide-leg cotton trousers | close-up | [39457741](https://www.pexels.com/photo/stylish-women-s-casual-white-top-fashion-look-39457741/) | 50, 50, 32 | 1080 × 1440 |
| `products/p22-tailored-trousers-black.webp` | Straight tailored trousers |  | [7752438](https://www.pexels.com/photo/a-woman-in-dress-shirt-and-black-pants-7752438/) | 42, 60, 66 | 1080 × 1440 |
| `products/p22-tailored-trousers-black-detail.webp` | Straight tailored trousers | close-up | [7752438](https://www.pexels.com/photo/a-woman-in-dress-shirt-and-black-pants-7752438/) | 50, 65, 34 | 1020 × 1360 |
| `products/p22-tailored-trousers-grey.webp` | Straight tailored trousers |  | [15221657](https://www.pexels.com/photo/woman-wearing-white-dress-shirt-and-gray-pants-15221657/) | 50, 52, 96 | 1080 × 1440 |
| `products/p22-tailored-trousers-grey-detail.webp` | Straight tailored trousers | close-up | [15221657](https://www.pexels.com/photo/woman-wearing-white-dress-shirt-and-gray-pants-15221657/) | 50, 50, 40 | 1080 × 1440 |
| `products/p24-high-rise-linen-trousers-ivory.webp` | High-rise linen trousers |  | [19456438](https://www.pexels.com/photo/studio-shot-of-a-woman-in-a-trendy-casual-outfit-19456438/) | 55, 54, 86 | 1080 × 1440 |
| `products/p24-high-rise-linen-trousers-ivory-detail.webp` | High-rise linen trousers | close-up | [19456438](https://www.pexels.com/photo/studio-shot-of-a-woman-in-a-trendy-casual-outfit-19456438/) | 62, 35, 36 | 910 × 1213 |
| `products/p26-linen-waistcoat-set-beige.webp` | Linen waistcoat and trouser set |  | [41116060](https://www.pexels.com/photo/elegant-fashion-portrait-in-neutral-tones-41116060/) | 45, 50, 98 | 1080 × 1440 |
| `products/p26-linen-waistcoat-set-beige-detail.webp` | Linen waistcoat and trouser set | close-up | [41116060](https://www.pexels.com/photo/elegant-fashion-portrait-in-neutral-tones-41116060/) | 42, 30, 36 | 1080 × 1440 |
| `products/p28-embroidered-kurta-set-mustard.webp` | Embroidered cotton-silk kurta set with dupatta |  | [20792015](https://www.pexels.com/photo/elegant-woman-wearing-an-embroidered-kurta-and-dupatta-set-20792015/) | 58, 63, 74 | 1080 × 1440 |
| `products/p28-embroidered-kurta-set-mustard-detail.webp` | Embroidered cotton-silk kurta set with dupatta | close-up | [20792015](https://www.pexels.com/photo/elegant-woman-wearing-an-embroidered-kurta-and-dupatta-set-20792015/) | 58, 62, 34 | 1080 × 1440 |
| `products/p28-embroidered-kurta-set-rose.webp` | Embroidered cotton-silk kurta set with dupatta |  | [14975739](https://www.pexels.com/photo/woman-in-pink-sutra-set-14975739/) | 48, 55, 88 | 1080 × 1440 |
| `products/p28-embroidered-kurta-set-rose-detail.webp` | Embroidered cotton-silk kurta set with dupatta | close-up | [14975739](https://www.pexels.com/photo/woman-in-pink-sutra-set-14975739/) | 48, 38, 36 | 1080 × 1440 |
| `products/p28-embroidered-kurta-set-green.webp` | Embroidered cotton-silk kurta set with dupatta |  | [31861623](https://www.pexels.com/photo/elegant-indian-woman-in-traditional-attire-31861623/) | 50, 42, 75 | 1080 × 1440 |
| `products/p28-embroidered-kurta-set-blue.webp` | Embroidered cotton-silk kurta set with dupatta |  | [20791992](https://www.pexels.com/photo/studio-shot-of-a-woman-wearing-an-embroidered-kurta-and-dupatta-set-20791992/) | 55, 67, 64 | 1080 × 1440 |
| `products/p28-embroidered-kurta-set-lilac.webp` | Embroidered cotton-silk kurta set with dupatta |  | [20792010](https://www.pexels.com/photo/studio-shot-of-a-woman-wearing-an-embroidered-kurta-and-dupatta-set-20792010/) | 45, 57, 78 | 1080 × 1440 |
| `products/p30-phulkari-dupatta-indigo.webp` | Embroidered phulkari dupatta |  | [12531652](https://www.pexels.com/photo/a-woman-in-traditional-indian-clothing-12531652/) | 56, 50, 78 | 1080 × 1440 |
| `products/p30-phulkari-dupatta-indigo-detail.webp` | Embroidered phulkari dupatta | close-up | [12531652](https://www.pexels.com/photo/a-woman-in-traditional-indian-clothing-12531652/) | 50, 46, 46 | 945 × 1260 |
| `products/p32-bridal-saree-gold.webp` | Bridal Kanchipuram silk saree with pure zari pallu |  | [12089493](https://www.pexels.com/photo/a-woman-in-gold-saree-dress-12089493/) | 50, 48, 88 | 1080 × 1440 |
| `products/p32-bridal-saree-gold-2.webp` | Bridal Kanchipuram silk saree with pure zari pallu | another view | [11826231](https://www.pexels.com/photo/a-woman-wearing-gold-dress-and-jewelries-11826231/) | 50, 52, 88 | 1080 × 1440 |
| `products/p32-bridal-saree-gold-detail.webp` | Bridal Kanchipuram silk saree with pure zari pallu | close-up | [12089493](https://www.pexels.com/photo/a-woman-in-gold-saree-dress-12089493/) | 45, 78, 34 | 1080 × 1440 |
| `products/p33-mens-cotton-kurta-white.webp` | Men’s cotton kurta with band collar |  | [18059035](https://www.pexels.com/photo/portrait-of-man-in-white-clothes-18059035/) | 55, 55, 86 | 1080 × 1440 |
| `products/p33-mens-cotton-kurta-white-detail.webp` | Men’s cotton kurta with band collar | close-up | [18059035](https://www.pexels.com/photo/portrait-of-man-in-white-clothes-18059035/) | 45, 58, 36 | 1080 × 1440 |
| `products/p33-mens-cotton-kurta-indigo.webp` | Men’s cotton kurta with band collar |  | [16911729](https://www.pexels.com/photo/young-man-wearing-a-kurta-and-standing-in-front-of-a-mausoleum-16911729/) | 50, 71, 57 | 1080 × 1440 |
| `products/p33-mens-cotton-kurta-beige.webp` | Men’s cotton kurta with band collar |  | [5938772](https://www.pexels.com/photo/a-man-in-beige-kurta-5938772/) | 50, 50, 100 | 1080 × 1440 |
| `products/p33-mens-cotton-kurta-beige-detail.webp` | Men’s cotton kurta with band collar | close-up | [5938772](https://www.pexels.com/photo/a-man-in-beige-kurta-5938772/) | 50, 35, 50 | 1080 × 1440 |
| `products/p33-mens-cotton-kurta-black.webp` | Men’s cotton kurta with band collar |  | [8770930](https://www.pexels.com/photo/man-wearing-a-traditional-black-kurta-8770930/) | 74, 50, 100 | 1080 × 1440 |
| `products/p33-mens-cotton-kurta-black-detail.webp` | Men’s cotton kurta with band collar | close-up | [8770930](https://www.pexels.com/photo/man-wearing-a-traditional-black-kurta-8770930/) | 75, 45, 50 | 1080 × 1440 |
| `products/p34-mens-kurta-set-mustard.webp` | Men’s silk-blend kurta set with pyjama |  | [34423747](https://www.pexels.com/photo/indian-man-posing-in-bright-yellow-kurta-34423747/) | 48, 52, 84 | 1080 × 1440 |
| `products/p34-mens-kurta-set-mustard-2.webp` | Men’s silk-blend kurta set with pyjama | another view | [34423743](https://www.pexels.com/photo/portrait-of-a-man-in-traditional-indian-attire-34423743/) | 52, 50, 88 | 1080 × 1440 |
| `products/p34-mens-kurta-set-mustard-3.webp` | Men’s silk-blend kurta set with pyjama | a third view | [34423730](https://www.pexels.com/photo/indian-man-in-traditional-yellow-kurta-portrait-34423730/) | 50, 55, 88 | 1080 × 1440 |
| `products/p34-mens-kurta-set-ivory.webp` | Men’s silk-blend kurta set with pyjama |  | [17261590](https://www.pexels.com/photo/portrait-of-man-in-traditional-clothing-17261590/) | 50, 50, 98 | 1080 × 1440 |
| `products/p34-mens-kurta-set-ivory-detail.webp` | Men’s silk-blend kurta set with pyjama | close-up | [17261590](https://www.pexels.com/photo/portrait-of-man-in-traditional-clothing-17261590/) | 57, 66, 54 | 972 × 1296 |
| `products/p35-mens-printed-shirt-white.webp` | Men’s printed short-sleeve shirt |  | [13287851](https://www.pexels.com/photo/a-man-in-printed-shirt-standing-on-the-beach-shore-13287851/) | 42, 38, 56 | 1080 × 1440 |
| `products/p35-mens-printed-shirt-white-detail.webp` | Men’s printed short-sleeve shirt | close-up | [13287851](https://www.pexels.com/photo/a-man-in-printed-shirt-standing-on-the-beach-shore-13287851/) | 44, 42, 32 | 1080 × 1440 |
| `products/p36-mens-linen-shirt-beige.webp` | Men’s linen shirt |  | [4295983](https://www.pexels.com/photo/man-in-beige-dress-shirt-and-black-pants-4295983/) | 52, 50, 100 | 1080 × 1440 |
| `products/p36-mens-linen-shirt-beige-detail.webp` | Men’s linen shirt | close-up | [4295983](https://www.pexels.com/photo/man-in-beige-dress-shirt-and-black-pants-4295983/) | 55, 40, 45 | 1080 × 1440 |
| `products/p36-mens-linen-shirt-white.webp` | Men’s linen shirt |  | [38236615](https://www.pexels.com/photo/portrait-of-man-in-white-shirt-outdoors-38236615/) | 50, 55, 90 | 1080 × 1440 |
| `products/p36-mens-linen-shirt-white-detail.webp` | Men’s linen shirt | close-up | [38236615](https://www.pexels.com/photo/portrait-of-man-in-white-shirt-outdoors-38236615/) | 50, 78, 42 | 1080 × 1440 |
| `products/p36-mens-linen-shirt-blue.webp` | Men’s linen shirt |  | [15906266](https://www.pexels.com/photo/man-wearing-a-shirt-and-beige-trousers-holding-straw-in-a-field-in-a-summer-afternoon-15906266/) | 52, 62, 56 | 1080 × 1440 |
| `products/p36-mens-linen-shirt-blue-detail.webp` | Men’s linen shirt | close-up | [15906266](https://www.pexels.com/photo/man-wearing-a-shirt-and-beige-trousers-holding-straw-in-a-field-in-a-summer-afternoon-15906266/) | 52, 62, 30 | 1080 × 1440 |
| `products/p37-mens-t-shirt-black.webp` | Men’s cotton T-shirt |  | [9558577](https://www.pexels.com/photo/man-in-black-crew-neck-long-sleeve-shirt-9558577/) | 48, 60, 78 | 1080 × 1440 |
| `products/p37-mens-t-shirt-black-2.webp` | Men’s cotton T-shirt | another view | [9558581](https://www.pexels.com/photo/man-in-black-crew-neck-t-shirt-holding-white-metal-bar-9558581/) | 60, 60, 72 | 1080 × 1440 |
| `products/p37-mens-t-shirt-white.webp` | Men’s cotton T-shirt |  | [8217507](https://www.pexels.com/photo/a-man-in-white-shirt-standing-8217507/) | 60, 60, 68 | 1080 × 1440 |
| `products/p37-mens-t-shirt-white-detail.webp` | Men’s cotton T-shirt | close-up | [8217507](https://www.pexels.com/photo/a-man-in-white-shirt-standing-8217507/) | 60, 62, 40 | 1080 × 1440 |
| `products/p38-mens-linen-trousers-beige.webp` | Men’s pleated linen trousers |  | [15906267](https://www.pexels.com/photo/man-wearing-a-shirt-and-trousers-standing-in-a-field-in-a-summer-afternoon-15906267/) | 50, 79, 42 | 1080 × 1440 |
| `products/p38-mens-linen-trousers-beige-worn.webp` | Men’s pleated linen trousers | with the shirt | [15906267](https://www.pexels.com/photo/man-wearing-a-shirt-and-trousers-standing-in-a-field-in-a-summer-afternoon-15906267/) | 50, 68, 62 | 1080 × 1440 |
| `products/p38-mens-linen-trousers-beige-detail.webp` | Men’s pleated linen trousers | close-up | [15906267](https://www.pexels.com/photo/man-wearing-a-shirt-and-trousers-standing-in-a-field-in-a-summer-afternoon-15906267/) | 50, 78, 24 | 1080 × 1440 |
| `products/p39-boys-kurta-set-mustard.webp` | Boys’ kurta set with printed waistcoat |  | [17015449](https://www.pexels.com/photo/a-young-boy-in-a-traditional-outfit-posing-in-studio-17015449/) | 45, 52, 88 | 1080 × 1440 |
| `products/p39-boys-kurta-set-mustard-detail.webp` | Boys’ kurta set with printed waistcoat | close-up | [17015449](https://www.pexels.com/photo/a-young-boy-in-a-traditional-outfit-posing-in-studio-17015449/) | 55, 45, 34 | 1080 × 1440 |
| `products/p40-girls-lehenga-set-rose.webp` | Girls’ embroidered lehenga set |  | [18983063](https://www.pexels.com/photo/smiling-girl-in-red-ornate-lehenga-beside-altar-18983063/) | 48, 46, 54 | 1080 × 1440 |
| `products/p40-girls-lehenga-set-rose-detail.webp` | Girls’ embroidered lehenga set | close-up | [18983063](https://www.pexels.com/photo/smiling-girl-in-red-ornate-lehenga-beside-altar-18983063/) | 49, 40, 31 | 937 × 1250 |
| `products/p40-girls-lehenga-set-mustard.webp` | Girls’ embroidered lehenga set |  | [18983042](https://www.pexels.com/photo/girl-standing-in-orange-ornate-lehenga-against-altar-18983042/) | 50, 57.5, 63 | 1080 × 1440 |
| `products/p40-girls-lehenga-set-mustard-detail.webp` | Girls’ embroidered lehenga set | close-up | [18983042](https://www.pexels.com/photo/girl-standing-in-orange-ornate-lehenga-against-altar-18983042/) | 50, 49, 34 | 1028 × 1371 |
| `products/p41-girls-cotton-dress-red.webp` | Girls’ cotton dress |  | [8385866](https://www.pexels.com/photo/cute-young-girl-in-floral-dress-8385866/) | 55, 50, 88 | 1080 × 1440 |
| `products/p41-girls-cotton-dress-red-detail.webp` | Girls’ cotton dress | close-up | [8385866](https://www.pexels.com/photo/cute-young-girl-in-floral-dress-8385866/) | 48, 42, 32 | 1080 × 1440 |
| `products/p41-girls-cotton-dress-white.webp` | Girls’ cotton dress |  | [28237360](https://www.pexels.com/photo/a-little-girl-in-a-white-dress-standing-in-the-grass-28237360/) | 50, 57, 80 | 1080 × 1440 |
| `products/p42-kids-t-shirt-white.webp` | Kids’ cotton T-shirt |  | [30683099](https://www.pexels.com/photo/casual-kid-s-fashion-in-studio-setting-30683099/) | 45, 30, 50 | 1080 × 1440 |
| `products/p42-kids-t-shirt-black.webp` | Kids’ cotton T-shirt |  | [22484333](https://www.pexels.com/photo/portrait-of-a-little-boy-in-a-striped-t-shirt-22484333/) | 50, 62, 74 | 1080 × 1440 |
| `products/p43-jhumka-earrings-gold.webp` | Jhumka earrings |  | [29415954](https://www.pexels.com/photo/elegant-gold-jhumka-earrings-on-white-fabric-29415954/) | 48, 47, 60 | 1080 × 1440 |
| `products/p43-jhumka-earrings-gold-detail.webp` | Jhumka earrings | close-up | [29415954](https://www.pexels.com/photo/elegant-gold-jhumka-earrings-on-white-fabric-29415954/) | 47, 47, 38 | 1027 × 1370 |
| `products/p43-jhumka-earrings-silver.webp` | Jhumka earrings |  | [17501823](https://www.pexels.com/photo/traditional-jewelry-17501823/) | 55, 55, 66 | 1080 × 1440 |
| `products/p43-jhumka-earrings-silver-detail.webp` | Jhumka earrings | close-up | [17501823](https://www.pexels.com/photo/traditional-jewelry-17501823/) | 62, 60, 40 | 768 × 1024 |
| `products/p44-cotton-tote-bag-maroon.webp` | Cotton tote bag |  | [7289666](https://www.pexels.com/photo/eco-shopping-bag-on-white-background-7289666/) | 50, 52, 88 | 1080 × 1440 |
| `products/p44-cotton-tote-bag-maroon-detail.webp` | Cotton tote bag | close-up | [7289666](https://www.pexels.com/photo/eco-shopping-bag-on-white-background-7289666/) | 55, 60, 34 | 1080 × 1440 |
| `products/p44-cotton-tote-bag-ivory.webp` | Cotton tote bag |  | [9587440](https://www.pexels.com/photo/a-cotton-tote-bag-with-flowers-and-leaves-design-9587440/) | 50, 50, 98 | 1080 × 1440 |
| `products/p44-cotton-tote-bag-ivory-detail.webp` | Cotton tote bag | close-up | [9587440](https://www.pexels.com/photo/a-cotton-tote-bag-with-flowers-and-leaves-design-9587440/) | 55, 63, 36 | 1080 × 1440 |
| `products/p45-beaded-clutch-gold.webp` | Beaded evening clutch |  | [4627902](https://www.pexels.com/photo/gold-sling-bag-covered-with-diamond-stones-4627902/) | 50, 45, 86 | 1080 × 1440 |
| `products/p45-beaded-clutch-gold-detail.webp` | Beaded evening clutch | close-up | [4627902](https://www.pexels.com/photo/gold-sling-bag-covered-with-diamond-stones-4627902/) | 40, 55, 36 | 1080 × 1440 |

## Adding or changing a photo

1. Check the licence on the page of the photo itself, and that no brand name can be read on it.
2. Save it as WebP under `public/images/products/<product>-<what-it-is>-<colour>.webp`. Photos are kept by browsers for a month, so a changed photo needs a new name.
3. Write it in the table above and in `lib/sample-photos.ts`.
4. Real products get their photos in the office, under Products, not here.
