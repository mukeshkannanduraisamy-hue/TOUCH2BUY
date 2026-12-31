"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { askCode, enterCode, type SignInState } from "@/app/actions/account";
import { Icon } from "./Icon";

/** Signing in: an email address, then the code sent to it. In the store office it leads back to the page it stands on. */
export function SignIn({ intro = "We email you a 6-digit code. There is no password to remember, and new customers get an account the same way." }: { intro?: string }) {
  const path = usePathname();
  const query = useSearchParams();
  /* In the office, back to the same page with the same dates, filters or search. */
  const next = path.startsWith("/admin") ? `${path}${query.size ? `?${query}` : ""}` : query.get("next") ?? "";
  const [asked, ask, asking] = useActionState(askCode, { step: "email", email: "" } as SignInState);
  const [entered, enter, entering] = useActionState(enterCode, null as unknown as SignInState);
  /* Whichever answer came last decides what to show. */
  const [last, setLast] = useState<SignInState>(asked);
  const [seen, setSeen] = useState({ asked, entered });
  if (seen.asked !== asked) { setSeen({ ...seen, asked }); setLast(asked); }
  if (seen.entered !== entered) { setSeen({ ...seen, entered }); setLast(entered); }
  const field = useRef<HTMLInputElement>(null);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } field.current?.focus(); }, [last]);
  const problem = last.problem && !asking && !entering && <p className="error" id="sign-problem" role="alert"><Icon name="circle-alert" />{last.problem}</p>;
  const described = last.problem ? "sign-problem" : undefined;

  return (
    <section className="sign-in" aria-labelledby="sign-title">
      <h2 id="sign-title">Sign in</h2>
      {last.step === "email" ? (
        <form action={ask} noValidate className="grid gap-2">
          <p>{intro}</p>
          <div className="field"><label htmlFor="sign-email">Email</label><input ref={field} key={last.email} id="sign-email" name="email" type="email" inputMode="email" autoComplete="email" maxLength={120} defaultValue={last.email} aria-invalid={Boolean(last.problem)} aria-describedby={described} /></div>
          {problem}
          <button className="btn" type="submit" aria-busy={asking}>{asking ? "Sending the code" : "Send me a code"}</button>
        </form>
      ) : (
        <>
          <form action={enter} noValidate className="grid gap-2">
            <p role="status">{last.note ?? `Enter the code we sent to ${last.email}.`}</p>
            <input type="hidden" name="email" value={last.email} /><input type="hidden" name="next" value={next} />
            <div className="field"><label htmlFor="sign-code">6-digit code</label><input ref={field} id="sign-code" name="code" className="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} aria-invalid={Boolean(last.problem)} aria-describedby={described} /></div>
            {problem}
            <button className="btn" type="submit" aria-busy={entering}>{entering ? "Checking" : "Sign in"}</button>
          </form>
          <form action={ask} className="actions"><input type="hidden" name="email" value={last.email} />
            <button className="link" type="submit" aria-busy={asking}>Send a new code</button>
            <button className="link" type="button" onClick={() => setLast({ step: "email", email: last.email })}>Use another email</button>
          </form>
        </>
      )}
    </section>
  );
}
