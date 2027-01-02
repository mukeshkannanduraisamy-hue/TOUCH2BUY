# Changes

## 2 January 2027: a review of every page, for the version that is live

Commit `cb86635`. **This is what the live site shows now.** It is the version that was live before (`6b9a940`) with the faults repaired that were found when every page was looked at on a computer, a laptop, a tablet and a phone.

- No text in [brackets] for shoppers. Each page says in a sentence what is added before the shop opens.
- "Add to Bag" on the first screen of a laptop. Photos that stay beside a long column of choices.
- On computers the row of departments folds away while someone reads on, and is back at the first move up.
- "Build an outfit" on one screen of a laptop. Empty bag, empty wishlist and missing pages show four pieces that are in stock.
- The home page no longer repeats its photos, apart from two. Categories stand level.
- First photos on a slow phone, measured on the live site before and after: categories 1.3 s instead of 2.3 s, product list 1.9 s (1.7 to 2.1 s) instead of 2.3 s, home page 1.5 s as before. The 1.2 s for the product list in that version's `docs/TEST_REPORT.md` was measured on the test computer and is not reached over the internet.
- All browsing checks were run again on the live site. One check of the message strip failed once, because the next message came before the test pressed pause, and passed twice after that.
- It now has the fixes made on this branch that it lacked: the pincode check in the bag, the coupon fixes in the checkout, crossed-out colours that are sold out.
- That version has its own full list in its `docs/CHANGELOG.md` and its results in `docs/TEST_REPORT.md`.
- Joined without changing another file here: this branch has other photos and another first screen. **The layout repairs are not in the version with the real photographs.**

## 2 January 2027: no letter on the saree in the first screen

Commit `6b9a940`. Live for a part of 2 January 2027, until the version above. It is the version below with this one repair, asked for by the owner.

- In the first screen the first letters of the product name and the price lay on the cloth on computers of 1024 to 1440 pixels. In maroon they could hardly be read. On phones of 390 and 430 pixels a last letter touched the sleeve.
- She now stands a little further from the words, and the words take a little less width. On small laptops the headline is up to 8 % smaller to make room.
- A new check measures the gap at seven screen sizes, also when she has followed the mouse as far as she goes. It fails on the version before.
- Joined without changing a file here: this branch has another first screen.

## 2 January 2027: real photographs for the 27 drawn samples, in the earlier look

Asked for by the owner. Commit `42f4bf8`. Live for a part of 2 January 2027, until the version above. It is the version that was live before (`ac560ca`), with 27 drawings replaced.

- 27 of its 45 samples were drawings. They now have the stock photographs from the library on this branch: 89 files cut from 51 Pexels photos. That version has its own `docs/IMAGE_LIBRARY.md` with the source of each.
- The pieces changed with their photos: 26 of the 27 have other colours than before, 14 have another name, and all have a description that fits. Prices, sizes and stock per size are as before.
- No drawing of a product is left: also not in the outfit builder, the menu, the category cards, the heads of the lists and the quick view. The program that made them is gone.
- Seven colours came with the photos: grey, red, green, blue, lilac, gold, silver. Someone who searches for "red" still finds maroon, and "blue" still finds indigo.
- Unchanged: the first screen, the 18 samples and the mood pictures made with AI, and the 3D cards.
- Joined like the version before it, without changing a file here.

## 2 January 2027: the look before the photographs, with the 3D cards

Live for a part of 2 January 2027, until the version above. Asked for by the owner. It is commit `ac560ca`: the look of `6312d6a`, with the satin first screen, and with the 3D cards below. Nothing else was changed in it.

- It is kept in the history of the branch and was joined without changing a file here. The files on the branch are still the version with the real photographs, which is ready to go live again.
- It does not have what came after `6312d6a`: the photographs, and the fixes made together with them, such as crossed-out colours that are sold out and the pincode check in the bag. Before the shop takes orders, those have to come with it.

## 2 January 2027: product cards in 3D

Asked for by the owner. Live on 2 January 2027, first with the real photographs, then with the look before them. Everywhere a product card stands: home page, lists, product page, wishlist.

- **Each card is a box in space,** also when nobody touches it: it stands at an angle, has depth and a shadow, and its side has the colour of the garment. Another colour changes the side too. The label and the buttons stand in front of the photo.
- **With a mouse** the box turns to the pointer, up to 15 degrees (5 before), and the front turns on to the second picture like the side of a cube. It waits a moment, so that nothing spins when the mouse only passes.
- **With a finger,** which had no depth at all before: the boxes lean with the page as it scrolls, and a swipe on the photo turns it from picture to picture. The buttons are 48 px to touch.
- **Opening a product:** the box stands flat at once, and its photo grows into the product page.
- **Less motion:** the cards are flat and still, as before.
- New file `styles/card.css`. No new package, no WebGL, no change to the database, to buying or to the office.

## 1 January 2027: real photographs

Finished and tested, but not on the live site: it was there for a short time on 1 and 2 January 2027, then the owner asked for the look before it. `IMAGE_LIBRARY.md` lists every photo with its page, photographer, licence and use.

- **No drawing, no picture made with AI.** 238 files cut from 144 free stock photos from Pexels: first screen, categories, occasions, campaigns, list headings, About, Returns and all samples. Each was looked at for brand names, hands and faces.
- **First screen:** six large photos, each with its own words and its own list. They change by themselves, and can be stopped, swiped or chosen. Phones get their own crop.
- **Home page:** sarees as strips that open, campaigns for weddings, family, summer and winter, categories with photos.
- **Samples:** 53 instead of 45, with new names and colours that fit their photos. New: jeans, men's jackets and footwear for women and men, with UK sizes, a size guide and its GST rate.
- **Said on the page:** product pages and the quick view say that these are stock photos standing in for the product. Your own photos take their place at once.
- **Taken out:** live satin, petals and kites of the first screen, the program that made the drawings, and the old picture files.
- **Merged from pull request #3 (Gemini):** sold-out colours are crossed out, a colour on a card changes with a click and not when the mouse passes over it, a coupon field on the payment step on phones, the way back to the address after a reload, an order that a coupon pays for completely also when online payment is not set up, and a pincode check in the bag.
- **Changed in that merge:** the pincode check in the bag looked only at the first piece, and could promise Cash on Delivery for a bag above the limit. It now goes by the whole bag. The coupon field on the payment step was inside the order form, so Apply also sent the order. It is outside now. The 84 stock photos for the old samples are in `public/sample-photos`, but no page uses them, because the samples changed.
- No new packages and no database step.

## 1 January 2027: ready for production

On the live site since 1 January 2027, together with the new brand below.

- **Lighter pictures:** AVIF for browsers that know it, fewer widths, kept for 31 days. The first screen of the home page downloads 38% less picture, a product page 45% less.
- **Sharing:** a link in WhatsApp and similar apps shows a picture, a title and the price. Photos added in the office are kept as JPEG from now on, because not every app can open WebP in a shared link. Shoppers still get the lighter form. A sample shares the shop's own picture and says that it is a sample.
- **Search engines:** a map of the shop, a file with what is private, one address for each page, and price, stock and stars for Google. One setting opens it, `SEARCH_ENGINES`. Until then, and for samples always, every page asks to be left out.
- **On the phone:** the browser's bar in the shop's colour, and name and icon when the shop is put on the home screen.
- **Settings that are only filled with a word** such as "test" count as empty, so sign-in says that it is not open yet instead of failing. A wrong database address stops the release with a clear message, and the running shop stays as it is.
- New: `GO_LIVE.md`, what is needed before opening. New test: `tests/search-check.js`.

## 1 January 2027: a new brand

On the live site since 1 January 2027. `IMPLEMENTATION_STATUS.md` goes through the brief, `BRAND_IDENTITY.md` and `LOGO_DESIGN.md` explain the choices.

- **Logo:** a square of cloth folded into a 2. New files for every use, new icons, and an introduction in which the cloth really folds.
- **Colours and letters:** rani, jamun and marigold instead of emerald and black. Kalnia and Anek Latin instead of Marcellus and Figtree. One turned corner on everything.
- **First screen:** silk drawn live, which can be touched. Each colour of the saree brings its own satin. Petals, with a button that stops them.
- **Header:** logo in the middle, menu below it. It lies on the silk of the first screen.
- **Home page:** categories as panels that open, rows that turn like cloth on a rail, large occasions, the sale on rani.
- **Lists:** open with a band in the department's colour, with photos and links to what is near.
- **Product page:** the photo comes closer where the mouse is, and the piece's own cloth fills the width of the page.
- **Bag, checkout, account, wishlist, tracking, empty pages, error pages and the office** in the new look. What they do has not changed.
- **Lighter:** typefaces 75 KB. The live silk waits until the page has settled, and is left out on devices without a graphics chip.
- New checks: nothing lies over a link or button, words on the silk can be read in every colour, what moves can be stopped.
- Taken out: the old logo, its loading screen and their files (`brand/logo`, `brand/loader`, `brand/react`).
- No new packages and no database step. Orders, stock, payment and sign-in work as before. In the payment window only the colour changed.

## 31 December 2026: the complete transformation

On the live site since 1 January 2027.

- **Cloth that moves:** silk, cotton and linen are drawn live in "Choose by cloth". They wave when you scroll, give way under the mouse or a finger, and come to rest. The page says it is a drawing.
- **Loading screen:** it hurries as soon as the page is ready.
- **First screen:** two buttons, "Shop sarees" and "Explore silk".
- **Home page:** a strip with real messages and a pause button, a large category tile, pieces on sale, and "You may also like" for someone who has looked around.
- **Search:** remembers what was searched on this device, and can forget it.
- **Product page:** "More like this" and a product code.
- **About TOUCH2BUY:** a new page with facts only.
- **Wishlist:** follows the account to every device, and leaves the device after signing out.
- **Office:** Customers, and Settings that say what the shop still needs.
- Tablets show the categories beside each other. Before, one filled the screen.
- Fixed in the office: on phones the shopper's name stands below the order number, so the total stays on the screen.
- Fixed: nine faults in this new work, listed in `PROJECT_AUDIT.md`.
- New database step: `0007_wishlist.sql`. It only adds one table, and runs by itself with `npm run db:setup`.
- No new packages, no change to payment or sign-in.

## 31 December 2026: the premium redesign

`IMPLEMENTATION_STATUS.md` goes through the brief point by point. `DESIGN_SYSTEM.md` and `MOTION_DESIGN_SYSTEM.md` hold the rules.

- **Logo:** when the loading screen ends, the logo flies onto the logo in the header.
- **First screen:** one large word on an emerald wall, with a saree standing in front of it, in every colour that is in stock. The rail of sarees moved down and is now the festival section.
- **Product cards:** the photo leans towards the mouse and comes closer. On touch screens the pictures are swiped. A quick view with colours, sizes and stock. The heart beats, and the picture flies to the bag.
- **From card to page:** the photo grows into the product page.
- **Menu on phones and tablets:** opens from every page.
- **Trending now:** the pieces ordered most in the last 30 days. Real orders only, and nothing is shown while there are too few.
- **Choose by cloth:** what silk, cotton and linen are like to wear, with the pieces made of them.
- A shop with its own products opens with its newest piece instead of a bare heading.
- Occasions are shown from three on. With one, the section was mostly empty.
- Fixed: in rows of products the ring around the first colour was cut off on wide screens.
- No new packages, no database step, no change to payment or sign-in.

## 31 December 2026: the team, reviews, coupons and HSN codes

What was still open in Gemini's list for the backend. `GEMINI_REVIEW_ANSWERS.md` answers every point.

- **Team**: the owner adds people in the office and chooses what each can do: orders and returns, products with stock and reviews, or money. They see only those pages, and what a piece costs only with "money". Owners are still set in `ADMIN_EMAILS`, and only they can change the team.
- **Reviews**: a shopper can review each piece of a delivered order, on the order page. The shop reads it before it appears. A changed review is read again. City and size are shown, never the name.
- Once a sample product has a real review, its made-up ones are gone. The same on the home page.
- **Coupons**: add, change, and switch on and off in the office.
- **HSN codes and brands** on products. Reports say which products have no code, and a new file adds up GST by code.
- Fixed: signing in to the office lost the dates, tab or search in the address, so a saved link to a report opened the wrong days.
- New database step: `0006_reviews_and_team.sql`. It only adds, and runs by itself with `npm run db:setup`.

## 31 December 2026: the logo and the loading screen

- The hanger logo is in the header, the footer, the store office and on packing slips, and in the browser tab and on phone home screens.
- The loading screen shows on the first page of a visit, then not again for 12 hours. It never shows in the office.
- It adds one second or so to that first page. To switch it off, take `<BrandLoader />` out of `app/layout.tsx`.
- Files, colours and rules for the logo are in `brand/README.md`.

## 31 December 2026: departments, pictures and the name

What was good in Gemini's redesign, brought over and repaired. `GEMINI_REVIEW_ANSWERS.md` says what was taken, what was not, and why.

- The shop is called TOUCH2BUY, with a green “2”, and has its own tab icon. The name is one line in `lib/config.ts`.
- Women, Men, Kids and Accessories: each has a menu, a list, filters, sizes and a size guide. A department with nothing in it is not shown. A shop with only one looks as it did before.
- 13 sample pieces for the new departments, so there are 45. They are drawings.
- 42 pictures for 18 pieces, one for each colour, made with AI and marked as samples.
- The banner is a picture of sarees on a rail. Point at one, or tap it, to see its price.
- The product page opens with the piece as it is worn, then two close-ups.
- Sizes and categories are asked after the department, because a man's M is not a woman's M.
- Search knows “men kurta”, “girls”, “jhumki”, “purse” and more.
- GST: jewellery 3% and bags 18%, whatever they cost. An accountant must confirm these.
- No new database step. A database that already has samples keeps its 32. Only a new one gets all 45.

## 31 December 2026: Gemini's audit checked and repaired

Every point is answered in `GEMINI_REVIEW_ANSWERS.md`.

- Money an order does not need is never kept: second payments, and payments after an order was cancelled or packed for cash, go back by themselves.
- If the bank turns a refund down later, the office sees it and can send it again.
- Unpaid orders ending together can no longer block people who are buying.
- Orders that a coupon covers completely are placed at once.
- An unpaid order can be cancelled and put back in the bag.
- Coupons can also be used in checkout.
- A new database starts empty. Set `SAMPLE_PRODUCTS=yes` before `npm run db:setup` to fill it with the samples.
- A shop with no products, or only a few, now looks right on every page.
- New database step: `0005_safer_records.sql`. It runs by itself with `npm run db:setup`.
- In Razorpay, also switch on the message `refund.failed`.

## 31 December 2026: the walk-through

- Looked at every page at seven widths and walked every journey. Fixed what was found; the list is at the end of the audit.
- An edited product shows in the shop by the time the office says "Saved".
- Shoppers no longer download the office's styles.
- Signing now refuses to work with an empty secret.

## 30 December 2026: the store office

- New at `/admin`, for the email addresses in `ADMIN_EMAILS`: dashboard, orders, returns, products, stock, reports, expenses.
- Photos for each colour, cropped to 3:4 and kept in the database.
- Every stock change is written down with its reason.
- GST, costs and profit for any days, with spreadsheet files.

## 30 December 2026: accounts

- Sign-in with a 6-digit email code. No passwords.
- Orders, saved addresses and details in one place.
- Cancel before sending. Ask for a refund or another size within 7 days of delivery.

## 30 December 2026: checkout and tracking

- Checkout in two steps, address then payment, with the total always in view.
- The address can be remembered on the device.
- Track an order on any device with its number and the mobile number.
- The order page shows progress and what happens next.
- Bag: total first, savings, coupon on request.
- Product: quantity and Buy now.
- Search with no results offers categories and best sellers.
- Shorter footer on phones and at checkout.

## 30 December 2026: things to touch

- Home: every saree on the banner rail is a product. Pointing at one, or tapping it, lets it down and shows its price.
- Home: "shop the photo" points on the block-print picture.
- Product cards: colour dots change the photo, the link and what "Add" adds.
- Quick add on phones: colour and size in one sheet.
- Product: full-screen photos with zoom. The address keeps the chosen colour.
- Size guide: a size finder. The size is marked on every product, on that device only.
- New page: build an outfit.
- Product and empty bag: recently viewed.
- "Added to bag" shows the piece and links to the bag. The bag shows how far free delivery is.
