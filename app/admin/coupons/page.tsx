import type { Metadata } from "next";
import { saveCoupon, switchCoupon } from "@/app/actions/admin";
import { CouponFields } from "@/components/office/CouponFields";
import { Ask, Do } from "@/components/office/Ask";
import { Office, PageHead } from "@/components/office/Office";
import { couponList, couponSays, couponState } from "@/lib/coupons";
import { dayOf } from "@/lib/dates";

export const metadata: Metadata = { title: "Coupons" };
const text = (n: number | null) => (n ? String(n) : "");

export default function CouponsPage() {
  return <Office need="money">{async ({ db }) => {
    const rows = await couponList(db), now = new Date().getTime();
    return (
      <>
        <PageHead title="Coupons" note="Codes that shoppers type in their bag. One order can use one code.">
          <Ask className="btn" icon="plus" label="Add a coupon" title="Add a coupon" submit="Save" done="Coupon saved" action={saveCoupon.bind(null, null)}><CouponFields isNew start={{ kind: "percent", value: "", minOrder: "", maxDiscount: "", maxUses: "", from: "", until: "" }} /></Ask>
        </PageHead>
        {rows.length ? <div className="table-wrap" tabIndex={0} role="region" aria-label="Coupons"><table className="list"><thead><tr><th scope="col">Code</th><th scope="col" className="wide">Now</th><th scope="col" className="r">Used</th><th scope="col"><span className="sr">Change</span></th></tr></thead><tbody>{rows.map((c) => {
          const state = couponState(c, now);
          return (
            <tr key={c.code}>
              <th scope="row"><b>{c.code}</b><span className="note block">{couponSays(c)}</span><span className="note narrow">{state.words}</span></th>
              <td className="wide">{state.words}</td>
              <td className="r">{c.used}{c.maxUses !== null && ` of ${c.maxUses}`}</td>
              <td className="r"><div className="row-actions">
                <Ask className="link" label="Change" about={c.code} title={`Change ${c.code}`} submit="Save" done="Coupon saved" action={saveCoupon.bind(null, c.code)}><CouponFields start={{ kind: c.kind, value: text(c.value), minOrder: text(c.minOrder), maxDiscount: text(c.maxDiscount), maxUses: text(c.maxUses), from: c.startsAt ? dayOf(c.startsAt) : "", until: c.endsAt ? dayOf(c.endsAt) : "" }} /></Ask>
                <Do className="link" action={switchCoupon.bind(null, c.code, !c.active)} done={c.active ? `${c.code} is switched off` : `${c.code} is switched on`}>{c.active ? "Switch off" : "Switch on"}<span className="sr"> {c.code}</span></Do>
              </div></td>
            </tr>
          );
        })}</tbody></table></div> : <p className="office-none">No coupons yet.</p>}
        <p className="note">Orders that used a code keep their discount when you change it or switch it off.</p>
      </>
    );
  }}</Office>;
}
