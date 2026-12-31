import type { SVGProps } from "react";
import { ICON, ICON_SMALL, ICON_SMALL_VIEW, ICON_VIEW, LETTERS, MARK, VIEW } from "./drawing";

type Props = Omit<SVGProps<SVGSVGElement>, "viewBox" | "children"> & {
  /** The whole name, the hanger alone, or the heavier hanger for 32 pixels and less. */
  kind?: "name" | "icon" | "icon-small";
  /** For dark backgrounds: white letters and a light green 2. */
  dark?: boolean;
  /** What screen readers say. Pass "" when the name is written next to it. */
  label?: string;
};

/** The TOUCH2BUY logo. Give it a width or a height with a class or a style. */
export function Logo({ kind = "name", dark = false, label = "TOUCH2BUY", ...rest }: Props) {
  const mark = dark ? "#8FCDB9" : "#0F5B4A";
  const said = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  if (kind !== "name") {
    const small = kind === "icon-small";
    return <svg viewBox={small ? ICON_SMALL_VIEW : ICON_VIEW} {...said} {...rest}><path fill={mark} d={small ? ICON_SMALL : ICON} /></svg>;
  }
  return (
    <svg viewBox={VIEW} {...said} {...rest}>
      <path fill={dark ? "#FFFFFF" : "#1A1A1A"} d={LETTERS.map((l) => l.d).join("")} />
      <path fill={mark} d={MARK} />
    </svg>
  );
}
