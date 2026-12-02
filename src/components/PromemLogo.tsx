'use client';

import React, { useEffect, useState } from 'react';

const BLOCKS = [
  { id: 'b1', col: 0, x: 0, y: 0, width: 18, height: 148 },
  { id: 'b2', col: 1, x: 26, y: 0, width: 18, height: 68 },
  { id: 'b3', col: 1, x: 26, y: 74, width: 18, height: 74 },
  { id: 'b4', col: 2, x: 52, y: 0, width: 18, height: 148 },
  { id: 'b5', col: 3, x: 78, y: 0, width: 18, height: 44 },
  { id: 'b6', col: 3, x: 78, y: 50, width: 18, height: 48 },
  { id: 'b7', col: 3, x: 78, y: 104, width: 18, height: 44 },
  { id: 'b8', col: 4, x: 104, y: 0, width: 18, height: 148 },
] as const;

const LETTERS = ['P', 'R', 'O', 'M', 'E', 'M'] as const;

const STEPS: readonly (readonly string[])[] = [
  ['b1', 'b2'],
  ['b1', 'b2', 'b3'],
  ['b2', 'b3', 'b4'],
  ['b1', 'b2', 'b4'],
  ['b4', 'b5', 'b6', 'b7'],
  ['b4', 'b5', 'b8'],
  [],
];

const DARK_REST = [
  '#94a3b8',
  '#cbd5e1',
  '#cbd5e1',
  '#0284c7',
  '#0ea5e9',
  '#0ea5e9',
  '#38bdf8',
  '#94a3b8',
] as const;

const LIGHT_REST = [
  '#64748b',
  '#94a3b8',
  '#94a3b8',
  '#0284c7',
  '#0ea5e9',
  '#0ea5e9',
  '#38bdf8',
  '#64748b',
] as const;

interface PromemLogoProps {
  dark?: boolean;
  height?: number;
  svgClassName?: string;
  wordmarkClassName?: string;
  gapClassName?: string;
  animateWordmark?: boolean;
}

export function PromemLogo({
  dark = true,
  height = 34,
  svgClassName,
  wordmarkClassName = 'tracking-[0.24em] text-sm sm:text-base',
  gapClassName = 'gap-3',
  animateWordmark = true,
}: PromemLogoProps) {
  const [step, setStep] = useState(6);
  const rest = dark ? DARK_REST : LIGHT_REST;
  const activeColor = dark ? '#7dd3fc' : '#0284c7';
  const width = Math.round((height * 122) / 148);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      return;
    }

    const timer = window.setTimeout(
      () => {
        setStep((s) => (s + 1) % STEPS.length);
      },
      step === 6 ? 2000 : 1100
    );

    return () => window.clearTimeout(timer);
  }, [step]);

  const activeSet = STEPS[step];
  const isFull = activeSet.length === 0;

  return (
    <div className={`inline-flex items-center ${gapClassName} select-none`}>
      <svg
        width={svgClassName ? undefined : width}
        height={svgClassName ? undefined : height}
        viewBox="0 0 122 148"
        fill="none"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className={svgClassName}
      >
        {BLOCKS.map((b, i) => {
          const isLit = !isFull && activeSet.includes(b.id);
          return (
            <rect
              key={b.id}
              x={b.x}
              y={b.y}
              width={b.width}
              height={b.height}
              rx={0}
              style={{
                fill: isLit ? activeColor : rest[i],
                opacity: isFull || isLit ? 1 : 0.42,
                transition:
                  'fill 850ms cubic-bezier(0.22, 1, 0.36, 1), opacity 850ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          );
        })}
      </svg>

      <span
        className={`inline-flex items-center font-semibold ${wordmarkClassName}`}
        aria-label="PROMEM"
      >
        {LETTERS.map((char, index) => {
          const isLetterActive = animateWordmark && !isFull && step === index;
          const baseColor = dark ? '#f8fafc' : '#0f172a';
          const mutedColor = dark ? 'rgba(248, 250, 252, 0.62)' : 'rgba(15, 23, 42, 0.55)';

          return (
            <span
              key={`${char}-${index}`}
              aria-hidden="true"
              style={{
                color: isFull
                  ? baseColor
                  : isLetterActive
                    ? activeColor
                    : mutedColor,
                textShadow:
                  isLetterActive && dark
                    ? '0 0 22px rgba(125, 211, 252, 0.45)'
                    : 'none',
                transition:
                  'color 850ms cubic-bezier(0.22, 1, 0.36, 1), text-shadow 850ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {char}
            </span>
          );
        })}
      </span>
    </div>
  );
}
