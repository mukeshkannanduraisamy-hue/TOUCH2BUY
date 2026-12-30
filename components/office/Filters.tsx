"use client";

import Form from "next/form";
import { Icon } from "../Icon";

type Choice = { name: string; label: string; value: string; options: { key: string; name: string }[] };

/** Search and filters above a list. A choice takes effect at once; the text when Enter or the button is pressed. `keep` holds values from elsewhere on the page. */
export function Filters({ path, q, hint, choices = [], keep = {} }: { path: string; q?: string; hint?: string; choices?: Choice[]; keep?: Record<string, string> }) {
  return (
    <Form action={path} className="office-filters" scroll={false} key={JSON.stringify([q, choices.map((c) => c.value)])}>
      {Object.entries(keep).filter(([, v]) => v).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {q !== undefined && <div className="office-search"><label className="search"><span className="sr">{hint}</span><Icon name="search" /><input name="q" type="search" defaultValue={q} placeholder={hint} maxLength={80} /></label><button className="btn btn-line" type="submit">Search</button></div>}
      {choices.map((c) => <label key={c.name} className="office-choice"><span>{c.label}</span><select name={c.name} defaultValue={c.value} onChange={(e) => e.currentTarget.form?.requestSubmit()}>{c.options.map((o) => <option key={o.key} value={o.key}>{o.name}</option>)}</select></label>)}
      {q === undefined && <noscript><button className="btn btn-line" type="submit">Show</button></noscript>}
    </Form>
  );
}
