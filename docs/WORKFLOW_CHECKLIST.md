# Workflow checklist

Done on 31 December 2026 in Chromium, with a test database and stand-ins for Razorpay and for the email service.

"Walked" means clicked through from start to end and looked at, at 1440, 1280, 1024, 768, 430, 390 and 360 pixels wide. "Tested" means an automatic browser test does it and checks the result, at the widths given.

## Shopper

| Workflow | Mark | How it was checked |
|---|---|---|
| Home to category to product | PASS | Walked, and tested |
| Men, Kids and Accessories: menu, list, sizes, size guide, into the bag | PASS | Looked at from 360 to 1440, tested at 1440 and 390 |
| Filter, sort, clear, and Back keeps them | PASS | Walked, and tested |
| Search, suggestions, no results | PASS | Walked, and tested |
| Colour, size, size guide, delivery date | PASS | Walked, and tested |
| Add to bag from a card and from the product, Buy now | PASS | Tested at 1440 and 390 |
| Wishlist, and moving between wishlist and bag | PASS | Tested at 1440 and 390 |
| Build an outfit | PASS | Tested at 1440 and 390 |
| Bag: quantity, coupon, a size that ran out | PASS | Tested at 1440 |
| Coupon in checkout | PASS | Tested at 1440 and 390 |
| Checkout with Cash on Delivery, to the order page | PASS | Walked, and tested |
| Checkout, paying online: paid, failed, closed, paid late | PASS | Tested at 1440 and 390, against the stand-in |
| Cancel an unpaid order and put it back in the bag | PASS | Tested at 1440, against the stand-in |
| A payment the order does not need goes back by itself | PASS | Tested, against the stand-in |
| Tracking an order from another device | PASS | Walked, and tested |
| Sign in, wrong code, too many tries | PASS | Walked, and tested, against the stand-in |
| Addresses: add, edit, remove, use at checkout | PASS | Walked, and tested |
| Cancel an order | PASS | Walked, and tested |
| Ask for a refund or another size | PASS | Walked, and tested |
| Review a delivered piece, change it, delete it | PASS | Tested at 1440, and looked at on a phone |
| Paying with the real Razorpay | NOT TESTED | Needs keys |
| Getting a real email | NOT TESTED | Needs a key and a domain |
| Buying on the live site | BLOCKED | Needs a database |

## Team

| Workflow | Mark | How it was checked |
|---|---|---|
| Strangers and signed-in shoppers are kept out of pages, actions and files | PASS | Tested |
| One order: pack, send, out for delivery, delivered and paid | PASS | Tested at 1440, 768 and 390 |
| Pack many orders at once | PASS | Tested at 1440 |
| Packing slip | PASS | Tested at 1440. NOT TESTED on a real printer |
| Cancel and refund, and a refund that fails | PASS | Tested at 1440 |
| Return: approve, turn down, take in, put back on sale, pay back | PASS | Tested at 1440 |
| Exchange: the new size is kept aside | PASS | Tested at 1440 |
| Add a product with colours, sizes and photos, then see it in the shop | PASS | Tested at 1440 |
| A new shop: from no products to the first order | PASS | Tested at 1440 and 390, and looked at |
| A refund the bank turns down later, sent again | PASS | Tested without a browser |
| Edit, hide, end a sale, change many at once | PASS | Tested at 1440. The shop has it by the time the office says "Saved" |
| Change stock, see its history | PASS | Tested at 1440, 768 and 390 |
| Reports add up, and the spreadsheet files hold the same numbers | PASS | Tested against the database |
| Expenses | PASS | Tested at 1440, 768 and 390 |
| Read a review, show it, keep it out with a reason | PASS | Tested at 1440, to the product page and the home page |
| Add a coupon, switch it off and on, use it in the bag | PASS | Tested at 1440 |
| Add someone to the team with one permission, change it, take them off | PASS | Tested at 1440: menu, closed pages, files, and actions sent by hand |
| HSN code and brand of a product, and GST by HSN code | PASS | Tested, against the database |
| Every office page fits, with nothing cut off or too small to touch | PASS | Tested at all seven widths |
