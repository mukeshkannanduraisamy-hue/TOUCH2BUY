import { isIPv4, isIPv6 } from "node:net";

/** The part of an internet address that stands for one home, office or phone. With IPv6 one customer has billions of addresses that share the first half. */
export function network(ip: string): string | null {
  if (isIPv4(ip)) return ip;
  if (!isIPv6(ip)) return null;
  const v4 = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i)?.[1];
  if (v4) return v4;
  const [head, tail] = ip.split("%")[0].split("::").map((x) => (x ? x.split(":") : []));
  const groups = tail ? [...head, ...Array<string>(Math.max(0, 8 - head.length - tail.length)).fill("0"), ...tail] : head;
  return groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(":");
}
