/* Shared by the browser and the server, so the refund someone sees is the refund they get. */

export const RETURN_REASONS = ["The size does not fit", "It looks different from the picture", "It is damaged or faulty", "The wrong piece came", "I changed my mind"];

/** The coupon is shared over the pieces by price, so returning everything gives back exactly what was paid for them.
    Working from totals, not piece by piece, keeps the rounding right however many times someone returns something. */
export function refundFor(order: { itemsTotal: number; discount: number }, before: number, value: number) {
  const paid = (v: number) => v - Math.round((order.discount * v) / order.itemsTotal);
  return paid(before + value) - paid(before);
}
