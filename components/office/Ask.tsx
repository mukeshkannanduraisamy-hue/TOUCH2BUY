"use client";

import { useId, useState } from "react";
import type { Done } from "@/app/actions/admin";
import { Icon } from "../Icon";
import type { IconName } from "../icons";
import { Sheet } from "../Sheet";
import { useDo } from "../useDo";

export { useDo };

export const Problem = ({ children }: { children: React.ReactNode }) => (children ? <p className="error" role="alert"><Icon name="circle-alert" />{children}</p> : null);

/** A button that does one thing straight away. For things that are easy to undo. */
export function Do({ action, done, className = "btn", children }: { action: () => Promise<Done>; done: string; className?: string; children: React.ReactNode }) {
  const { pending, problem, run } = useDo();
  return <><button className={className} type="button" aria-busy={pending} onClick={() => !pending && run(action, done)}>{children}</button><Problem>{problem}</Problem></>;
}

type AskProps = {
  label: React.ReactNode; icon?: IconName; /** Read out when the label alone does not say enough. */ about?: string; title: string; text?: React.ReactNode; submit: string; done: string;
  action: (form: FormData) => Promise<Done>; className?: string; children?: React.ReactNode;
};

/** A button that asks first, in a small window. The window can hold fields. */
export function Ask({ label, icon, about, title, text, submit, done, action, className = "btn btn-line", children }: AskProps) {
  const [open, setOpen] = useState(false);
  const { pending, problem, setProblem, run } = useDo();
  const id = useId();
  return (
    <>
      <button className={className} type="button" aria-haspopup="dialog" onClick={() => { setProblem(null); setOpen(true); }}>{icon && <Icon name={icon} />}{label}{about && <span className="sr"> {about}</span>}</button>
      {open && (
        <Sheet title={title} titleId={id} onClose={() => setOpen(false)}>
          <form className="ask" noValidate onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); if (!pending) run(() => action(form), done, () => setOpen(false)); }}>
            {text && <div>{text}</div>}
            {children}
            <Problem>{problem}</Problem>
            <div className="actions"><button className="btn" type="submit" aria-busy={pending}>{submit}</button><button className="btn btn-line" type="button" onClick={() => setOpen(false)}>Go back</button></div>
          </form>
        </Sheet>
      )}
    </>
  );
}
