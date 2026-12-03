"use client";
// src/components/BlueGlowSweep.tsx

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const ActiveSectionContext = createContext<number | null>(null);

export function SectionGlowProvider({
  activeSection,
  children,
}: {
  activeSection: number;
  children: React.ReactNode;
}) {
  return (
    <ActiveSectionContext.Provider value={activeSection}>
      {children}
    </ActiveSectionContext.Provider>
  );
}

/**
 * Estimates how long (ms) a string takes to "speak" using the exact same
 * rhythm rules as GlowText so subheadings & buttons can follow naturally.
 */
export function estimateSpeechMs(text: string): number {
  let t = 0;
  for (const ch of Array.from(text)) {
    if (/\s/.test(ch)) {
      t += 48;
    } else if (/[.,;—–-]/.test(ch)) {
      t += 210;
    } else if ([":", "?", "!"].includes(ch)) {
      t += 320;
    } else {
      t += 72;
    }
  }
  return t;
}

function useSectionTrigger(
  ref: React.RefObject<HTMLElement | null>,
  sectionIndex?: number
) {
  const activeSection = useContext(ActiveSectionContext);
  const [playId, setPlayId] = useState(0);
  const wasActiveRef = useRef(false);

  // Primary trigger: synced directly with page.tsx activeSection state
  useEffect(() => {
    if (sectionIndex === undefined || activeSection === null) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const isNowActive = activeSection === sectionIndex;
    if (isNowActive && !wasActiveRef.current) {
      wasActiveRef.current = true;
      setPlayId((prev) => prev + 1);
    } else if (!isNowActive && wasActiveRef.current) {
      wasActiveRef.current = false;
    }
  }, [activeSection, sectionIndex]);

  // Fallback trigger if used without explicit sectionIndex (e.g. dynamic success message)
  useEffect(() => {
    if (sectionIndex !== undefined) return;
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const observeTarget = el.closest("[data-snap-section]") ?? el;
    let inView = false;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.18 && !inView) {
            inView = true;
            setPlayId((prev) => prev + 1);
          } else if (!entry.isIntersecting && inView) {
            inView = false;
          }
        }
      },
      { threshold: [0, 0.18] }
    );

    observer.observe(observeTarget);
    return () => observer.disconnect();
  }, [ref, sectionIndex]);

  return playId;
}

export function GlowText({
  text,
  sectionIndex,
  delayMs = 0,
  afterText,
  variant = "dark",
  className,
}: {
  text: string;
  sectionIndex?: number;
  delayMs?: number;
  afterText?: string;
  variant?: "dark" | "light";
  className?: string;
}) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const playId = useSectionTrigger(spanRef, sectionIndex);

  const computedBaseDelay = useMemo(() => {
    return delayMs + (afterText ? estimateSpeechMs(afterText) + 260 : 0);
  }, [delayMs, afterText]);

  // Build words with realistic human speaking timestamps per character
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
        cursorMs += 48; // micro-breath between words
        items.push({ type: "space", key: idx });
        return;
      }

      const chars = Array.from(token).map((ch) => {
        const atMs = cursorMs;
        if (/[.,;—–-]/.test(ch)) {
          cursorMs += 210; // natural clause pause
        } else if ([":", "?", "!"].includes(ch)) {
          cursorMs += 320; // sentence pause
        } else {
          cursorMs += 72; // calm human speaking syllable speed (~13.8 chars/sec)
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
                          animationDelay: `${computedBaseDelay + c.atMs}ms`,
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
  sectionIndex,
  delayMs = 400,
  afterText,
}: {
  sectionIndex?: number;
  delayMs?: number;
  afterText?: string;
}) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const playId = useSectionTrigger(spanRef, sectionIndex);

  const totalDelay = useMemo(() => {
    return delayMs + (afterText ? estimateSpeechMs(afterText) + 220 : 0);
  }, [delayMs, afterText]);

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
