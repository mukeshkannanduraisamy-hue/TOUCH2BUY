import type { Metadata } from "next";
import { removePerson, savePerson } from "@/app/actions/admin";
import { Ask } from "@/components/office/Ask";
import { Office, PageHead } from "@/components/office/Office";
import { owners } from "@/lib/auth";
import { RIGHTS, type Right } from "@/lib/rights";
import { staffList } from "@/lib/staff";

export const metadata: Metadata = { title: "Team" };

export default function TeamPage() {
  return <Office need="owner">{async ({ db }) => {
    const rows = await staffList(db);
    return (
      <>
        <PageHead title="Team" note="Who can open the store office, and what each person can do there.">
          <Ask className="btn" icon="user-plus" label="Add someone" title="Add someone to the team" submit="Add to the team" done="Added to the team" action={savePerson.bind(null, null)}>
            <div className="field"><label htmlFor="t-email">Email address</label><input id="t-email" name="email" type="email" maxLength={120} autoComplete="off" autoCapitalize="none" spellCheck={false} aria-describedby="t-email-note" /><p className="note" id="t-email-note">They sign in with a code sent here. Tell them to open the shop’s address with /admin at the end.</p></div>
            <Fields name="" rights={[]} />
          </Ask>
        </PageHead>
        <section className="office-part" aria-labelledby="owners"><h2 id="owners">Owners</h2>
          <ul className="plain-rows">{owners().map((email) => <li key={email}><b className="break-all">{email}</b><span>Everything</span></li>)}</ul>
          <p className="note">Owners are set where the shop is hosted, under ADMIN_EMAILS, so nobody can add or remove one from here.</p>
        </section>
        <section className="office-part" aria-labelledby="people"><h2 id="people">People you added</h2>
          {rows.length ? <div className="table-wrap" tabIndex={0} role="region" aria-labelledby="people"><table className="list"><thead><tr><th scope="col">Person</th><th scope="col">Can do</th><th scope="col"><span className="sr">Change</span></th></tr></thead><tbody>{rows.map((p) => (
            <tr key={p.email}>
              <th scope="row">{p.name}<span className="note block">{p.email}</span></th>
              <td>{RIGHTS.filter((r) => p.rights.includes(r.key)).map((r) => <span key={r.key} className="block">{r.name}</span>)}</td>
              <td className="r"><div className="row-actions">
                <Ask className="link" label="Change" about={p.name} title={`What can ${p.name} do?`} submit="Save" done="Saved" action={savePerson.bind(null, p.email)}><Fields name={p.name} rights={p.rights} /></Ask>
                <Ask className="link" label="Remove" about={p.name} title={`Take ${p.name} off the team?`} text={<p>They can no longer open the store office, from their next click. They can still sign in to shop, and what they did stays in the records.</p>} submit="Take off the team" done="Taken off the team" action={removePerson.bind(null, p.email)} />
              </div></td>
            </tr>
          ))}</tbody></table></div> : <p className="office-none">Nobody yet. Add the people who pack, take photos or do the books, and give each only what they need.</p>}
        </section>
      </>
    );
  }}</Office>;
}

const Fields = ({ name, rights }: { name: string; rights: Right[] }) => (
  <>
    <div className="field"><label htmlFor="t-name">Name</label><input id="t-name" name="name" maxLength={60} autoComplete="off" defaultValue={name} /></div>
    <fieldset className="ticks"><legend>What they can do</legend>{RIGHTS.map((r) => <label key={r.key} className="tick-row"><input type="checkbox" name="rights" value={r.key} defaultChecked={rights.includes(r.key)} /><span>{r.name}<small>{r.what}</small></span></label>)}</fieldset>
  </>
);
