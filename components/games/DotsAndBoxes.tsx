"use client";

import { useEffect, useState } from "react";
import { Seg, Tally, pick, useScore } from "./shared";

const N = 4; // boxes per side (5 × 5 dots): roomy enough for fingers on a phone
const S = 60; // spacing in SVG units
const M = 16; // margin
type P = 0 | 1;
type Mode = "cpu" | "2p";
type State = { lines: Record<string, P>; boxes: (P | null)[]; turn: P };

const hk = (r: number, c: number) => `h${r}-${c}`;
const vk = (r: number, c: number) => `v${r}-${c}`;

const ALL: string[] = [];
for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++) ALL.push(hk(r, c));
for (let r = 0; r < N; r++) for (let c = 0; c <= N; c++) ALL.push(vk(r, c));

const sides = (b: number) => {
  const r = Math.floor(b / N);
  const c = b % N;
  return [hk(r, c), hk(r + 1, c), vk(r, c), vk(r, c + 1)];
};
/** The one or two boxes a line borders. */
function boxesOf(key: string): number[] {
  const [r, c] = key.slice(1).split("-").map(Number);
  const out: number[] = [];
  if (key[0] === "h") {
    if (r > 0) out.push((r - 1) * N + c);
    if (r < N) out.push(r * N + c);
  } else {
    if (c > 0) out.push(r * N + c - 1);
    if (c < N) out.push(r * N + c);
  }
  return out;
}
const count = (b: number, lines: Record<string, P>) => sides(b).filter((k) => k in lines).length;

const fresh = (): State => ({ lines: {}, boxes: Array(N * N).fill(null), turn: 0 });

function apply(s: State, key: string): State {
  const lines = { ...s.lines, [key]: s.turn };
  const boxes = [...s.boxes];
  let closed = 0;
  for (const b of boxesOf(key)) {
    if (boxes[b] === null && count(b, lines) === 4) {
      boxes[b] = s.turn;
      closed++;
    }
  }
  // Close a box and you go again.
  return { lines, boxes, turn: closed ? s.turn : ((1 - s.turn) as P) };
}

/** Take a free box if there is one, avoid handing one over, otherwise give away as little as possible. */
function computerLine(s: State): string {
  const free = ALL.filter((k) => !(k in s.lines));
  const taking = free.filter((k) => boxesOf(k).some((b) => count(b, s.lines) === 3));
  if (taking.length) return pick(taking);
  const safe = free.filter((k) => boxesOf(k).every((b) => count(b, s.lines) < 2));
  if (safe.length) return pick(safe);
  const cost = (k: string) => boxesOf(k).filter((b) => count(b, s.lines) === 2).length;
  const least = Math.min(...free.map(cost));
  return pick(free.filter((k) => cost(k) === least));
}

function geom(key: string) {
  const [r, c] = key.slice(1).split("-").map(Number);
  const x = M + c * S;
  const y = M + r * S;
  return key[0] === "h" ? { x1: x, y1: y, x2: x + S, y2: y } : { x1: x, y1: y, x2: x, y2: y + S };
}

export default function DotsAndBoxes() {
  const [mode, setMode] = useState<Mode>("cpu");
  const [s, setS] = useState<State>(fresh);
  const [last, setLast] = useState<string | null>(null);
  const [score, setScore, reset] = useScore("dots:cpu", { you: 0, draw: 0, cpu: 0 });

  const mine = s.boxes.filter((b) => b === 0).length;
  const theirs = s.boxes.filter((b) => b === 1).length;
  const over = mine + theirs === N * N;
  const cpuTurn = mode === "cpu" && s.turn === 1 && !over;
  const names = mode === "cpu" ? ["You", "Computer"] : ["Player 1", "Player 2"];

  function move(key: string) {
    if (key in s.lines || over) return;
    const next = apply(s, key);
    setS(next);
    setLast(key);
    const a = next.boxes.filter((b) => b === 0).length;
    const b = next.boxes.filter((b) => b === 1).length;
    if (mode === "cpu" && a + b === N * N) {
      setScore((x) => (a > b ? { ...x, you: x.you + 1 } : b > a ? { ...x, cpu: x.cpu + 1 } : { ...x, draw: x.draw + 1 }));
    }
  }

  useEffect(() => {
    if (!cpuTurn) return;
    const t = window.setTimeout(() => move(computerLine(s)), 480);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cpuTurn, s]);

  function newGame(m: Mode = mode) {
    setMode(m);
    setS(fresh());
    setLast(null);
  }

  let status: string;
  if (over) status = mine === theirs ? `A draw, ${mine} boxes each.` : `${names[mine > theirs ? 0 : 1]} ${mode === "cpu" && mine > theirs ? "win" : "wins"}, ${Math.max(mine, theirs)} to ${Math.min(mine, theirs)}!`;
  else if (cpuTurn) status = "Computer is drawing a line…";
  else status = mode === "cpu" ? "Your turn. Tap between two dots." : `${names[s.turn]}’s turn.`;

  const size = 2 * M + N * S;

  return (
    <div className="game">
      <div className="controls">
        <Seg label="Opponent" value={mode} onChange={(m) => newGame(m)} options={[{ value: "cpu", label: "vs Computer" }, { value: "2p", label: "2 players" }]} />
      </div>

      <p className="status" aria-live="polite">
        {status}{" "}
        <span className="boxcount">
          <span className="p0">{names[0]} {mine}</span> · <span className="p1">{names[1]} {theirs}</span>
        </span>
      </p>

      <svg className={`board dots ${cpuTurn ? "wait" : ""}`} viewBox={`0 0 ${size} ${size}`} role="group" aria-label="Dots and boxes board">
        <defs>
          {[0, 1].map((p) => (
            <pattern key={p} id={`hatch${p}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="7" className={`hatch p${p}`} />
            </pattern>
          ))}
        </defs>

        {s.boxes.map((owner, b) =>
          owner === null ? null : (
            <g key={b} className="claimed">
              <rect x={M + (b % N) * S + 4} y={M + Math.floor(b / N) * S + 4} width={S - 8} height={S - 8} fill={`url(#hatch${owner})`} />
              <text x={M + (b % N) * S + S / 2} y={M + Math.floor(b / N) * S + S / 2 + 8} className={`initial p${owner}`}>
                {mode === "cpu" ? (owner === 0 ? "Y" : "C") : owner + 1}
              </text>
            </g>
          ),
        )}

        {ALL.map((key) => {
          const g = geom(key);
          const owner = s.lines[key];
          if (owner !== undefined)
            return <line key={key} {...g} pathLength={1} className={`drawn p${owner} ${key === last ? "fresh" : ""}`} />;
          const label = `${key[0] === "h" ? "Horizontal" : "Vertical"} line ${key.slice(1).replace("-", ", ")}`;
          return (
            <g
              key={key}
              className="slot"
              tabIndex={cpuTurn || over ? -1 : 0}
              role="button"
              aria-label={label}
              onClick={() => !cpuTurn && move(key)}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && !cpuTurn) {
                  e.preventDefault();
                  move(key);
                }
              }}
            >
              <line {...g} className="guide" />
              <line {...g} className="hit" />
            </g>
          );
        })}

        {Array.from({ length: (N + 1) * (N + 1) }, (_, i) => (
          <circle key={i} cx={M + (i % (N + 1)) * S} cy={M + Math.floor(i / (N + 1)) * S} r="4" className="dot" />
        ))}
      </svg>

      <div className="after">
        <button type="button" className="stamp" onClick={() => newGame()}>{over ? "Play again" : "New game"}</button>
      </div>

      {mode === "cpu" && (
        <>
          <dl className="scores">
            <div><dt>You</dt><dd><Tally n={score.you} label="You" /></dd></div>
            <div><dt>Draws</dt><dd><Tally n={score.draw} label="Draws" /></dd></div>
            <div><dt>Computer</dt><dd><Tally n={score.cpu} label="Computer" /></dd></div>
          </dl>
          <button type="button" className="linkbtn" onClick={reset}>Rub out the scores</button>
        </>
      )}
    </div>
  );
}
