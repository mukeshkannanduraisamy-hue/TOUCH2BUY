import { STATES } from "./config.ts";

export type Address = { name: string; mobile: string; email: string | null; line1: string; line2: string; landmark: string | null; city: string; state: string; pincode: string };
export type AddressErrors = Partial<Record<keyof Address, string>>;

export const LIMITS = { name: 80, email: 120, line1: 120, line2: 120, landmark: 80, city: 60 } as const;

/** Drops control characters and repeated spaces. */
const clean = (v: unknown) => (typeof v === "string" ? v.replace(/\p{C}/gu, " ").replace(/\s+/g, " ").trim() : "");

/** A 10-digit Indian mobile number, however it was typed, or null. */
export function readMobile(raw: unknown): string | null {
  const v = clean(raw).replace(/[\s()-]/g, "").replace(/^(\+?91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(v) ? v : null;
}

/** Used in the browser for quick answers and again on the server, which is the check that counts. */
export function checkAddress(raw: unknown): { value: Address; errors: null } | { value: null; errors: AddressErrors } {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const errors: AddressErrors = {};
  const text = (key: keyof typeof LIMITS, missing: string | null, min = 1) => {
    const v = clean(r[key]);
    if (v.length > LIMITS[key]) errors[key] = `Use ${LIMITS[key]} characters or fewer`;
    else if (missing && v.length < min) errors[key] = missing;
    return v;
  };
  const mobile = readMobile(r.mobile);
  const value: Address = {
    name: text("name", "Enter the name of the person receiving the order", 2),
    mobile: mobile ?? "",
    email: text("email", null) || null,
    line1: text("line1", "Enter your flat, house or building", 2),
    line2: text("line2", "Enter your street or area", 2),
    landmark: text("landmark", null) || null,
    city: text("city", "Enter your city or town", 2),
    state: clean(r.state),
    pincode: clean(r.pincode),
  };
  if (!mobile) errors.mobile = "Enter a 10-digit mobile number";
  if (value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.email)) errors.email = "Enter an email like name@example.com, or leave it empty";
  if (!STATES.includes(value.state)) errors.state = "Choose your state";
  if (!/^[1-9]\d{5}$/.test(value.pincode)) errors.pincode = "Enter a 6-digit pincode, such as 600001";
  return Object.keys(errors).length ? { value: null, errors } : { value, errors: null };
}
