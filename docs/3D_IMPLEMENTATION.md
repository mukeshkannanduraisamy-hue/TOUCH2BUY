# 3D

## What is there now

Depth made from flat pictures. **None of it is a 3D model, and the shop never says it is.**

- The first screen has three layers: a wall, the word, and a saree cut out of its picture. They move by different amounts.
- Cards lean towards the mouse, in perspective.
- The cloth section draws silk, cotton and linen live, with folds that move when touched. It is one flat drawing with light and shadow worked out for it (`lib/cloth-gl.ts`), not a model of a garment, and the page says "It is a drawing".
- Up to three pictures of each piece: the whole, the upper part, the lower part.

No library is used. Only the cloth needs WebGL. Without it, with less motion, with data saving, or when the graphics chip gives up, the picture of the piece stays in its place.

## What is not there

A 360° viewer. There is no 3D file of any product, so a viewer could not be tested with a real garment. It would also be a button that leads to nothing. It is **not built**.

## When the first real model exists

A model must be made from the real garment: a 3D scan, or a model by an artist who has the piece. A model guessed from one photo would show a back and a cloth nobody has seen, and mislead the buyer.

**File.** GLB, up to 3 MB, textures up to 2048px, real size in metres, standing on the ground, facing forward. The name is the product number and the colour: `p46-indigo.glb`.

**Steps**

1. **Storage.** A `models` table like `photos`: product, colour, file. It only adds to the database. *Ask the owner first.*
2. **Upload** in the office, on the product page, below the photos. Check the first four bytes (`glTF`) and the size on the server, as is done for photos.
3. **Viewer** in `components/ModelView.tsx`, loaded with `next/dynamic` and only after the shopper presses "Turn it around". Suggested: `three` with `@react-three/fiber` and `@react-three/drei`. That is a large download, so it must never be part of the first load. *A new package: ask the owner first.*
4. **Place.** The last picture of the gallery in `components/ProductView.tsx`, only for a colour that has a model.
5. **Security header** in `next.config.ts`. Pictures from `blob:` are already allowed. Loading textures may also need `blob:` in `connect-src`, and files compressed with Draco need `wasm-unsafe-eval` and `worker-src blob:`.

**It must have**

- Turning with mouse, finger and arrow keys. Zoom with limits. A "Reset view" button.
- Soft light from above and in front, close to the light of the photos, so the colour of the cloth stays true.
- One picture per movement, not sixty per second: `frameloop="demand"`. Nothing is drawn while it is off the screen.
- Pixel ratio of at most 2.
- The photo stays in place until the model is ready, and also when WebGL is missing, the file fails or the phone is weak.
- With "less motion": no turning by itself.
- A text for screen readers: what is shown, and that the photos show the same piece.

**Check before it goes live:** the product page's own scripts have not grown for shoppers who never press the button.
