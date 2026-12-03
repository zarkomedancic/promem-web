"use client";
// src/components/BlueGlowSweep.tsx

import React, { useEffect, useMemo, useRef, useState } from "react";

function useEverySectionOpen(ref: React.RefObject<HTMLElement | null>) {
  const [playId, setPlayId] = useState(0);
  const inViewRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const observeTarget = el.closest("[data-snap-section]") ?? el;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio >= 0.38 && !inViewRef.current) {
            inViewRef.current = true;
            setPlayId((prev) => prev + 1);
          } else if (entry.intersectionRatio <= 0.08 && inViewRef.current) {
            inViewRef.current = false;
          }
        }
      },
      { threshold: [0, 0.08, 0.38] }
    );

    observer.observe(observeTarget);
    return () => observer.disconnect();
  }, [ref]);

  return playId;
}

export function GlowText({
  text,
  delayMs = 0,
  variant = "dark",
  className,
}: {
  text: string;
  delayMs?: number;
  variant?: "dark" | "light";
  className?: string;
}) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const playId = useEverySectionOpen(spanRef);

  const { tokens, offsets, totalChars } = useMemo(() => {
    const rawTokens = text.split(/(\s+)/);
    const tokenOffsets: number[] = [];
    let count = 0;

    for (const token of rawTokens) {
      tokenOffsets.push(count);
      if (!/^\s+$/.test(token)) {
        count += Array.from(token).length;
      }
    }

    return {
      tokens: rawTokens,
      offsets: tokenOffsets,
      totalChars: count,
    };
  }, [text]);

  // Conversational speaking cadence (~36-46ms per character, capped gently for long sentences)
  const stepMs = Math.min(
    46,
    Math.max(28, Math.round(1450 / Math.max(totalChars, 1)))
  );

  const charClass =
    variant === "light" ? "promem-glow-char-light" : "promem-glow-char-dark";

  return (
    <span ref={spanRef} className={className}>
      <span className="sr-only">{text}</span>
      <span key={playId} aria-hidden="true">
        {tokens.map((token, tIdx) => {
          if (!token) return null;
          if (/^\s+$/.test(token)) {
            return <React.Fragment key={tIdx}> </React.Fragment>;
          }

          const chars = Array.from(token);
          const baseOffset = offsets[tIdx];

          return (
            <span key={tIdx} className="inline-block whitespace-nowrap">
              {chars.map((ch, cIdx) => {
                const charIndex = baseOffset + cIdx;
                return (
                  <span
                    key={cIdx}
                    className={playId > 0 ? charClass : undefined}
                    style={
                      playId > 0
                        ? {
                            animationDelay: `${delayMs + charIndex * stepMs}ms`,
                          }
                        : undefined
                    }
                  >
                    {ch}
                  </span>
                );
              })}
            </span>
          );
        })}
      </span>
    </span>
  );
}

export function GlowCellSweep({ delayMs = 650 }: { delayMs?: number }) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const playId = useEverySectionOpen(spanRef);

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
            style={{ animationDelay: `${delayMs}ms` }}
          />
          <span
            className="promem-cell-sheen absolute -inset-y-3 -left-1/2 w-[70%]"
            style={{ animationDelay: `${delayMs}ms` }}
          />
        </React.Fragment>
      )}
    </span>
  );
}
