# 3D

## What is there now

Depth made from cloth, light and flat pictures. **None of it is a 3D model of a garment, and the shop never says it is.**

- **The first screen** has five layers: satin, headline, petals, a saree cut out of its picture, and petals in front of her. They move by different amounts with the mouse and the scroll.
- **The satin** is worked out live for every point on the screen: folds that bend, with light from one side. It gives way under a finger. Each colour of the saree has its own satin.
- **Silk, cotton and linen** on the home page, and **the cloth of a piece** on its page, are drawn in the same way, with their weave. The page says "It is a drawing".
- **Cards** lean in perspective, with a light that follows the mouse. **Rows** turn each card as it comes in from the side.
- **Petals** turn in space while they fall.

No library is used. Only the cloth needs WebGL 2 (`lib/cloth-gl.ts`, 6 KB). It is started when the page has settled and the cloth is near the screen, and then:

| Situation | What happens |
|---|---|
| No WebGL, no graphics chip, data saving, "less motion" | A still picture of the same satin, or the photo of the piece, stays. Everything else works |
| Frames come too slowly | It is drawn less sharp, in two steps, and then stands still |
| Nothing touches it | It comes to rest, and no more pictures are drawn |
| Off the screen, or the stop button | It is not drawn |
| The browser takes the chip away | The picture is there again |
| Sharpness | At most one point for each point of the page on the satin, one and a half on the small cloths |

**Why not Three.js, which the brief allows.** It is made for scenes with several objects, cameras and models. Here there is one flat surface with a formula for cloth on it. With Three.js the picture would be the same and the download about 150 KB larger. It becomes the right tool on the day a real model exists, see below.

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
