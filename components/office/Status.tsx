import type { OrderLine } from "@/lib/office";
import { ORDER_WORD, paymentWord } from "@/lib/office-words";
import { Icon } from "../Icon";

/** The order's status in words. Lateness and a refund that failed come with an icon as well. */
export function Status({ order: o, payment = false }: { order: Pick<OrderLine, "status" | "paymentStatus" | "paymentMethod" | "late">; payment?: boolean }) {
  return (
    <span className="status"><span>{ORDER_WORD[o.status]}</span>
      {o.late && <span className="status-warn"><Icon name="triangle-alert" />Late</span>}
      {o.paymentStatus === "refund_due" && !payment && <span className="status-warn"><Icon name="triangle-alert" />Refund to send</span>}
    </span>
  );
}
export const Payment = ({ order: o }: { order: Pick<OrderLine, "status" | "paymentStatus" | "paymentMethod"> }) => (o.paymentStatus === "refund_due" ? <span className="status-warn"><Icon name="triangle-alert" />{paymentWord(o)}</span> : <>{paymentWord(o)}</>);
