"use client";

import { useId, useState } from "react";
import { deleteReview, sendReview } from "@/app/actions/reviews";
import { sizeText } from "@/lib/format";
import type { ProductPhoto } from "@/lib/types";
import { Photo, Stars } from "./bits";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";
import { useDo } from "./useDo";

const WORDS = ["Bad", "Not good", "All right", "Good", "Very good"];
type Mine = { stars: number; text: string | null; status: "waiting" | "shown" | "hidden"; why: string | null };
type Item = { id: number; name: string; colour: string; size: string; photo?: ProductPhoto; review?: Mine };
const SAYS = { waiting: "Thank you. It appears in the shop once we have read it.", shown: "It is in the shop.", hidden: "It is not shown in the shop." };

/** One row for each piece of a delivered order: write a review, or change the one that is there. */
export function ReviewRow({ number, item }: { number: string; item: Item }) {
  const [open, setOpen] = useState(false);
  const { pending, problem, setProblem, run } = useDo();
  const [stars, setStars] = useState(item.review?.stars ?? 0);
  const [text, setText] = useState(item.review?.text ?? "");
  const id = useId(), mine = item.review;
  const start = () => { setProblem(null); setStars(mine?.stars ?? 0); setText(mine?.text ?? ""); setOpen(true); };
  return (
    <li>
      <Photo alt="" photo={item.photo} sizes="56px" />
      <div>
        <p>{item.name}<span className="note block">{item.colour}, {sizeText(item.size)}</span></p>
        {mine && <div className="my-review"><Stars stars={mine.stars} />{mine.text && <p className="words">{mine.text}</p>}<p className="note">{SAYS[mine.status]}{mine.why && ` ${mine.why}. You can change what you wrote.`}</p></div>}
        <button className="link" type="button" aria-haspopup="dialog" onClick={start}>{mine ? "Change or delete" : "Write a review"}<span className="sr"> of {item.name}, {item.colour.toLowerCase()}</span></button>
      </div>
      {open && (
        <Sheet title={mine ? "Your review" : "How is it?"} titleId={id} onClose={() => setOpen(false)}>
          <form className="review-form" noValidate onSubmit={(e) => { e.preventDefault(); if (pending) return; if (!stars) return setProblem("Choose from 1 to 5 stars."); const form = new FormData(e.currentTarget); run(() => sendReview(number, item.id, form), "Thank you for your review", () => setOpen(false)); }}>
            <p>{item.name}, {item.colour.toLowerCase()}, {sizeText(item.size)}</p>
            <fieldset className="star-input"><legend>Stars</legend>
              <div>{WORDS.map((w, i) => <label key={w} className={i < stars ? "is-on" : undefined}><input type="radio" name="stars" value={i + 1} checked={stars === i + 1} onChange={() => { setStars(i + 1); setProblem(null); }} /><Icon name="star" full={i < stars} /><span className="sr">{i + 1} out of 5, {w.toLowerCase()}</span></label>)}</div>
              <p aria-hidden="true">{stars ? WORDS[stars - 1] : "Choose from 1 to 5"}</p>
            </fieldset>
            <div className="field"><label htmlFor={`${id}-text`}>Your words (optional)</label><textarea id={`${id}-text`} name="text" rows={5} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} aria-describedby={`${id}-note`} /><p className="note" id={`${id}-note`}>Fit, fabric, colour, how it washed. Shown with your city and size, never with your name.</p></div>
            {problem && <p className="error" role="alert"><Icon name="circle-alert" />{problem}</p>}
            <div className="actions"><button className="btn" type="submit" aria-busy={pending}>{mine ? "Save" : "Send review"}</button>{mine && <button className="btn btn-line" type="button" aria-busy={pending} onClick={() => !pending && run(() => deleteReview(number, item.id), "Review deleted", () => setOpen(false))}>Delete it</button>}</div>
          </form>
        </Sheet>
      )}
    </li>
  );
}
