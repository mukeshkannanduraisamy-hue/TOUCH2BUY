import { isIPv4, isIPv6 } from "node:net";

/** The part of an internet address that stands for one home, office or phone. With IPv6 one customer has billions of addresses that share the first half. */
export function network(ip: string): string | null {
  if (isIPv4(ip)) return ip;
  if (!isIPv6(ip)) return null;
  /* The same address can be written in many ways. This gives one of them, with only hexadecimal groups. */
  const [head, tail] = new URL(`http://[${ip.split("%")[0]}]`).hostname.slice(1, -1).split("::").map((x) => (x ? x.split(":") : []));
  const groups = tail ? [...head, ...Array<string>(8 - head.length - tail.length).fill("0"), ...tail] : head;
  /* An IPv4 address written as IPv6 */
  if (groups.slice(0, 6).join(":") === "0:0:0:0:0:ffff") return groups.slice(6).flatMap((g) => [parseInt(g, 16) >> 8, parseInt(g, 16) & 255]).join(".");
  return groups.slice(0, 4).join(":");
}
