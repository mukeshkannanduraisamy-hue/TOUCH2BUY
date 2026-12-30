"use client";

import { useState } from "react";
import type { Done } from "@/app/actions/admin";
import { Problem, useDo } from "./Ask";

export function NoteForm({ note, action }: { note: string; action: (form: FormData) => Promise<Done> }) {
  const [text, setText] = useState(note);
  const { pending, problem, run } = useDo();
  return (
    <form className="ask" onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); run(() => action(form), "Note saved"); }}>
      <div className="field"><label className="sr" htmlFor="team-note">Note for the team</label><textarea id="team-note" name="note" rows={3} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} placeholder="Only the team sees this" /></div>
      <Problem>{problem}</Problem>
      {text !== note && <button className="btn btn-line" type="submit" aria-busy={pending}>Save note</button>}
    </form>
  );
}
