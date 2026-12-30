"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import styles from "./Touch2BuyLoader.module.css";

export type Touch2BuyLoaderProps = {
  /** 'light' (silk ivory), 'dark' (velvet forest), or 'auto' (follows prefers-color-scheme) */
  theme?: "light" | "dark" | "auto";
  /** Minimum time in ms so quick loads still show a graceful blink (keep short to avoid blocking!) */
  minDurationMs?: number;
  /** Hard failsafe so a stalled network never traps the shopper on the loader */
  maxDurationMs?: number;
  /** Only play once per browser tab session (recommended for production UX) */
  oncePerSession?: boolean;
  /** Optional subtitle below the wordmark */
  tagline?: string;
  /** Called once the fade-out finishes and the loader unmounts */
  onComplete?: () => void;
};

const SESSION_KEY = "t2b_loader_seen";
const noopSubscribe = () => () => {};
function readSeen(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Reusable initial-load splash screen for Next.js 16 App Router.
 * - Fixed overlay (zero CLS / layout shift)
 * - Never blocks Next.js navigation or crawlers (SSR renders children immediately underneath)
 * - Respects prefers-reduced-motion automatically via CSS and JS
 * - Lightweight pure SVG + CSS transform/opacity animations (GPU-composited)
 */
export function Touch2BuyLoader({
  theme = "light",
  minDurationMs = 950,
  maxDurationMs = 2200,
  oncePerSession = true,
  tagline = "Handloom & Contemporary",
  onComplete,
}: Touch2BuyLoaderProps) {
  const seenBefore = useSyncExternalStore(noopSubscribe, readSeen, () => false);
  const [phase, setPhase] = useState<"visible" | "leaving" | "gone">("visible");

  useEffect(() => {
    if (oncePerSession && seenBefore) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minMs = reduced ? 240 : minDurationMs;
    const started = performance.now();
    let leaveTimer: number | undefined;
    let doneTimer: number | undefined;
    let cancelled = false;

    const finish = () => {
      if (cancelled) return;
      const elapsed = performance.now() - started;
      const wait = Math.max(0, minMs - elapsed);
      leaveTimer = window.setTimeout(() => {
        if (cancelled) return;
        if (oncePerSession) {
          try {
            sessionStorage.setItem(SESSION_KEY, "1");
          } catch {
            // Ignore storage blocks (private browsing)
          }
        }
        setPhase("leaving");
        doneTimer = window.setTimeout(() => {
          if (cancelled) return;
          setPhase("gone");
          onComplete?.();
        }, reduced ? 160 : 520);
      }, wait);
    };

    const maxTimer = window.setTimeout(finish, reduced ? 400 : maxDurationMs);

    if (document.readyState === "complete") {
      finish();
    } else {
      window.addEventListener("load", finish, { once: true });
    }

    return () => {
      cancelled = true;
      window.clearTimeout(maxTimer);
      if (leaveTimer) window.clearTimeout(leaveTimer);
      if (doneTimer) window.clearTimeout(doneTimer);
      window.removeEventListener("load", finish);
    };
  }, [minDurationMs, maxDurationMs, oncePerSession, seenBefore, onComplete]);

  if (phase === "gone" || (oncePerSession && seenBefore)) return null;

  return (
    <div
      className={`${styles.overlay} ${phase === "leaving" ? styles.leaving : ""}`}
      data-theme={theme}
      role="status"
      aria-live="polite"
      aria-label="Loading TOUCH2BUY"
    >
      <div className={styles.stage}>
        <div className={styles.markWrap}>
          <svg className={styles.mark} viewBox="0 0 120 120" fill="none" aria-hidden="true">
            <g strokeLinecap="round" strokeLinejoin="round">
              <path className={styles.arc} d="M 16 49 A 40 40 0 0 1 51 14" strokeWidth={2} />
              <circle className={styles.dot} cx={29} cy={27} r={4} />
              <path
                className={styles.thread}
                d="M 45 48 C 48 37, 57 32, 66 34 C 74 36, 77 44, 75 52 C 72 62, 60 72, 46 82"
                strokeWidth={1.35}
              />
              <path
                className={styles.main}
                d="M 35 48 C 37 29, 52 21, 69 23 C 85 25, 92 37, 89 52 C 86 67, 67 77, 34 95 L 87 95 C 91.5 95, 95 92, 96 87"
                strokeWidth={7.6}
              />
            </g>
          </svg>
        </div>

        <div className={styles.wordMask}>
          <div className={styles.word}>
            <span className={styles.touch}>TOUCH</span>
            <span className={styles.two}>2</span>
            <span className={styles.buy}>BUY</span>
          </div>
        </div>

        <div className={styles.rule} aria-hidden="true" />
        <div className={styles.tag}>{tagline}</div>
        <div className={styles.sheen} aria-hidden="true" />

        <div className={styles.progress} aria-hidden="true">
          <i />
        </div>
      </div>
    </div>
  );
}
