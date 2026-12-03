"use client";
// src/components/BlueGlowSweep.tsx

import React, { useEffect, useMemo, useRef, useState } from "react";

// Reading cadence constants (brisk natural reading speed, ~28-32% faster than before)
const CHAR_STEP_MS = 48;       // ~20.8 chars/sec brisk natural reading
const SPACE_PAUSE_MS = 32;     // crisp word separation
const COMMA_PAUSE_MS = 130;    // brief clause breath (, ; - —)
const PERIOD_PAUSE_MS = 210;   // sentence breath (. : ? !)
export const CHAR_GLOW_MS = 620; // must match CSS animation duration so tails NEVER overlap
const ITEM_GAP_MS = 120;       // clean beat after previous element completely finishes glowing

/**
 * Exact millisecond duration from the first character lighting up
 * until the LAST character has largely finished its glow tail,
 * guaranteeing strict sequential reading with zero overlap.
 */
export function getExactSequenceMs(text: string): number {
  let cursor = 0;
  for (const ch of Array.from(text)) {
    if (/\s/.test(ch)) {
      cursor += SPACE_PAUSE_MS;
    } else if (/[.,;—–-]/.test(ch)) {
      cursor += COMMA_PAUSE_MS;
    } else if ([":", "?", "!"].includes(ch)) {
      cursor += PERIOD_PAUSE_MS;
    } else {
      cursor += CHAR_STEP_MS;
    }
  }
  // Add tail settle time so previous sentence finishes glowing before next begins
  return cursor + Math.round(CHAR_GLOW_MS * 0.78) + ITEM_GAP_MS;
}

/**
 * Bulletproof trigger: checks whether this element's parent <section>
 * currently covers the middle band of the viewport. Works identically across
 * all slides (1..6), custom smooth scrolling, navbar jumps, and mobile.
 */
function useActiveSlideTrigger(ref: React.RefObject<HTMLElement | null>) {
  const [playId, setPlayId] = useState(0);
  const activeRef = useRef(false);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;

    const checkPosition = () => {
      const el = ref.current;
      if (!el) return;
      const section = (el.closest("section") ?? el) as HTMLElement;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;

      // Active when the section spans across the viewport's central reading zone (45% of screen height)
      const probeY = vh * 0.45;
      const isCentered = rect.top <= probeY && rect.bottom >= probeY;

      // Reset once the section moves meaningfully away so scrolling back always replays
      const isCompletelyAway = rect.bottom < vh * 0.15 || rect.top > vh * 0.85;

      if (isCentered && !activeRef.current) {
        activeRef.current = true;
        setPlayId((prev) => prev + 1);
      } else if (isCompletelyAway && activeRef.current) {
        activeRef.current = false;
      }
    };

    const onScrollOrResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(checkPosition);
    };

    // Initial check on mount + slight settle check
    checkPosition();
    const initTimer = window.setTimeout(checkPosition, 120);

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      window.clearTimeout(initTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [ref]);

  return playId;
}

export function SectionGlowProvider({
  children,
}: {
  activeSection?: number;
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

export function GlowText({
  text,
  delayMs = 180,
  afterTexts = [],
  afterCellsCount = 0,
  variant = "dark",
  className,
}: {
  text: string;
  sectionIndex?: number;
  delayMs?: number;
  afterText?: string;
  afterTexts?: string[];
  afterCellsCount?: number;
  variant?: "dark" | "light";
  className?: string;
}) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const playId = useActiveSlideTrigger(spanRef);

  const startDelayMs = useMemo(() => {
    let total = delayMs;
    for (const prev of afterTexts) {
      if (prev) total += getExactSequenceMs(prev);
    }
    if (afterCellsCount > 0) {
      total += afterCellsCount * 950;
    }
    return total;
  }, [delayMs, afterTexts, afterCellsCount]);

  const wordsWithTimings = useMemo(() => {
    const rawTokens = text.split(/(\s+)/);
    const items: Array<
      | { type: "space"; key: number }
      | { type: "word"; key: number; chars: Array<{ ch: string; atMs: number }> }
    > = [];

    let cursorMs = 0;

    rawTokens.forEach((token, idx) => {
      if (!token) return;
      if (/^\s+$/.test(token)) {
        cursorMs += SPACE_PAUSE_MS;
        items.push({ type: "space", key: idx });
        return;
      }

      const chars = Array.from(token).map((ch) => {
        const atMs = cursorMs;
        if (/[.,;—–-]/.test(ch)) {
          cursorMs += COMMA_PAUSE_MS;
        } else if ([":", "?", "!"].includes(ch)) {
          cursorMs += PERIOD_PAUSE_MS;
        } else {
          cursorMs += CHAR_STEP_MS;
        }
        return { ch, atMs };
      });

      items.push({ type: "word", key: idx, chars });
    });

    return items;
  }, [text]);

  const charClass =
    variant === "light" ? "promem-glow-char-light" : "promem-glow-char-dark";

  return (
    <span ref={spanRef} className={className}>
      <span className="sr-only">{text}</span>
      <span key={playId} aria-hidden="true">
        {wordsWithTimings.map((item) => {
          if (item.type === "space") {
            return <React.Fragment key={item.key}> </React.Fragment>;
          }

          return (
            <span key={item.key} className="inline-block whitespace-nowrap">
              {item.chars.map((c, cIdx) => (
                <span
                  key={cIdx}
                  className={playId > 0 ? charClass : undefined}
                  style={
                    playId > 0
                      ? {
                          animationDelay: `${startDelayMs + c.atMs}ms`,
                        }
                      : undefined
                  }
                >
                  {c.ch}
                </span>
              ))}
            </span>
          );
        })}
      </span>
    </span>
  );
}

export function GlowCellSweep({
  delayMs = 180,
  afterTexts = [],
  afterCellsCount = 0,
}: {
  sectionIndex?: number;
  delayMs?: number;
  afterText?: string;
  afterTexts?: string[];
  afterCellsCount?: number;
}) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const playId = useActiveSlideTrigger(spanRef);

  const totalDelay = useMemo(() => {
    let total = delayMs;
    for (const prev of afterTexts) {
      if (prev) total += getExactSequenceMs(prev);
    }
    if (afterCellsCount > 0) {
      total += afterCellsCount * 950;
    }
    return total;
  }, [delayMs, afterTexts, afterCellsCount]);

  return (
    <span
      ref={spanRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden z-10"
    >
      {playId > 0 && (
        <React.Fragment key={playId}>
          <span
            className="promem-cell-ring absolute inset-0 rounded-[inherit]"
            style={{ animationDelay: `${totalDelay}ms` }}
          />
          <span
            className="promem-cell-sheen absolute -inset-y-3 -left-1/2 w-[70%]"
            style={{ animationDelay: `${totalDelay}ms` }}
          />
        </React.Fragment>
      )}
    </span>
  );
}
