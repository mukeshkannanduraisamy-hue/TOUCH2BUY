"use client";

import Image from "next/image";
import { useState } from "react";
import { deletePhoto, movePhoto, uploadPhoto } from "@/app/actions/admin";
import { plural } from "@/lib/format";
import { useStore } from "../StoreProvider";
import { Dot } from "../bits";
import { Icon } from "../Icon";
import { Ask, Do, Problem } from "./Ask";

const WIDE = 1200, TALL = 1600;

/** Cuts the middle of a photo to 3:4 and makes it small enough for the shop. Happens in the browser, so uploads stay quick. */
async function prepare(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => { throw new Error(`This browser cannot open ${file.name}. Save it as a JPEG and try again.`); });
  const scale = Math.min(picture.width / 3, picture.height / 4);
  const w = scale * 3, h = scale * 4;
  if (w < 600) throw new Error(`${file.name} is too small. Use a photo at least 600 pixels wide after cutting it to 3:4.`);
  const canvas = document.createElement("canvas");
  canvas.width = Math.min(WIDE, Math.round(w)); canvas.height = Math.min(TALL, Math.round(h));
  const pen = canvas.getContext("2d")!;
  /* A JPEG has no see-through parts. They would turn black. */
  pen.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--white").trim();
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(picture, (picture.width - w) / 2, (picture.height - h) / 2, w, h, 0, 0, canvas.width, canvas.height);
  picture.close();
  /* Every app that shows a shared link can open a JPEG. Shoppers get something lighter from the picture service. */
  const out = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.86));
  if (!out) throw new Error(`We could not read ${file.name}.`);
  return out;
}

type Photo = { id: number; colour: string | null };

export function PhotoManager({ productId, name, colours, photos, sampled }: { productId: string; name: string; colours: string[]; photos: Photo[]; sampled: string[] }) {
  const { say } = useStore();
  const [busy, setBusy] = useState<{ colour: string | null; done: number; of: number } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const sketched = sampled.some((c) => colours.includes(c) && !photos.some((p) => p.colour === c || p.colour === null));
  const rest = [...new Set(photos.map((p) => p.colour).filter((c): c is string => c !== null && !colours.includes(c)))];

  async function add(colour: string | null, files: File[]) {
    if (!files.length) return;
    setProblem(null);
    const wrong: string[] = [];
    let done = 0;
    for (const file of files) {
      setBusy({ colour, done, of: files.length });
      try {
        const form = new FormData();
        form.set("photo", await prepare(file));
        const r = await uploadPhoto(productId, colour, form);
        if (r.ok) done++; else wrong.push(r.message ?? "");
      } catch (e) { wrong.push(e instanceof Error && e.message.includes(file.name) ? e.message : `${file.name} was not sent. Check your connection and try again.`); }
    }
    setBusy(null);
    if (wrong.length) setProblem(wrong.join(" "));
    if (done) say(plural(done, "photo added", "photos added"));
  }

  return (
    <>
      <p className="note">The first photo of a colour is the one on cards, the second appears when someone points at a card. We keep the middle of each photo, at 3:4. Use only photos you took or have the right to use.{sketched && " Colours without a photo show a sample picture."}</p>
      <Problem>{problem}</Problem>
      <div className="photo-groups">{[...colours, ...rest, null].map((colour) => {
        const mine = photos.filter((p) => p.colour === colour);
        const title = colour ?? "Every colour";
        return (
          <section key={title} aria-label={`Photos, ${title}`}>
            <h3>{colour && <Dot colour={colour} />}{title}{rest.includes(title) && <span className="note">No longer sold</span>}</h3>
            <ul>{mine.map((p, i) => (
              <li key={p.id}><div className="photo"><Image src={`/photos/${p.id}`} alt={`${name}, ${title.toLowerCase()}, photo ${i + 1}`} fill sizes="128px" /></div>
                <div className="photo-tools">{i > 0 && <Do className="tap" done="Photo moved" action={movePhoto.bind(null, p.id)}><Icon name="arrow-left" /><span className="sr">Move photo {i + 1} of {title.toLowerCase()} earlier</span></Do>}
                  <Ask className="tap" icon="trash-2" label={<span className="sr">Delete photo {i + 1} of {title.toLowerCase()}</span>} title="Delete this photo?" text={<p>It disappears from the shop at once and cannot be brought back.</p>} submit="Delete" done="Photo deleted" action={deletePhoto.bind(null, p.id)} /></div></li>
            ))}
              <li><label className="photo-add" aria-busy={busy?.colour === colour && busy !== null}><input className="sr" type="file" accept="image/*" multiple disabled={busy !== null} onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; add(colour, files); }} /><Icon name="image-plus" /><span>{busy && busy.colour === colour ? `Adding ${busy.done + 1} of ${busy.of}` : "Add photos"}<span className="sr"> for {title.toLowerCase()}</span></span></label></li>
            </ul>
          </section>
        );
      })}</div>
    </>
  );
}
