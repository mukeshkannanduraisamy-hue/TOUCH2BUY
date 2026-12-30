import { showDay } from "@/lib/format";
import { Icon } from "./Icon";

const STEPS = [["placed", "Order placed"], ["packed", "Packed"], ["shipped", "Shipped"], ["out_for_delivery", "Out for delivery"], ["delivered", "Delivered"]] as const;
export type Happened = { status: string; at: Date | string };

/** Where an order is, from placed to delivered. Dates come from the order's own history. */
export function OrderProgress({ status, events, deliverBy }: { status: string; events: Happened[]; deliverBy: Date | string }) {
  const now = STEPS.findIndex(([s]) => s === status);
  if (now < 0) return null;
  const day = (d: Date | string) => showDay(new Date(d).getTime());
  return (
    <ol className="progress" aria-label="Order progress">
      {STEPS.map(([key, name], i) => {
        const at = events.findLast((e) => e.status === key)?.at;
        return (
          <li key={key} className={i <= now ? "is-done" : undefined} aria-current={i === now ? "step" : undefined}>
            <i>{i <= now && <Icon name="check" />}</i>
            <span><b>{name}</b>{i <= now && at ? <span className="note">{day(at)}</span> : key === "delivered" && <span className="note">Expected {day(deliverBy)}</span>}<span className="sr">{i <= now ? ", done" : ", not yet"}</span></span>
          </li>
        );
      })}
    </ol>
  );
}
