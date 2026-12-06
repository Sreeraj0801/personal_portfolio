"use client";

import { useCallback, useEffect, useState } from "react";

/** Scores kept on this device, like a tally on the back of a notebook. */
export function useScore<T extends Record<string, number>>(key: string, initial: T) {
  const [score, setScore] = useState<T>(initial);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("game:" + key) || "null");
      setScore(saved ? { ...initial, ...saved } : initial);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const update = useCallback(
    (fn: (s: T) => T) =>
      setScore((prev) => {
        const next = fn(prev);
        try {
          localStorage.setItem("game:" + key, JSON.stringify(next));
        } catch {}
        return next;
      }),
    [key],
  );
  const reset = useCallback(() => update(() => initial), [update, initial]);
  return [score, update, reset] as const;
}

/** Tally marks: |||| with a stroke through every fifth. */
export function Tally({ n, label }: { n: number; label: string }) {
  if (n === 0) return <span className="tally-num" aria-label={`${label}: 0`}>0</span>;
  if (n > 20) return <span className="tally-num" aria-label={`${label}: ${n}`}>{n}</span>;
  const groups = Math.ceil(n / 5);
  const width = groups * 30;
  const marks = [];
  for (let i = 0; i < n; i++) {
    const g = Math.floor(i / 5);
    const k = i % 5;
    const x = g * 30 + 3 + k * 5;
    marks.push(
      k < 4 ? (
        <path key={i} d={`M${x} 3 L${x + 0.6} 19`} />
      ) : (
        <path key={i} d={`M${g * 30} 15 L${g * 30 + 24} 6`} />
      ),
    );
  }
  return (
    <svg className="tally" viewBox={`0 0 ${width} 22`} width={width} height={22} role="img" aria-label={`${label}: ${n}`}>
      {marks}
    </svg>
  );
}

/** A row of toggle buttons (mode, difficulty). */
export function Seg<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];
