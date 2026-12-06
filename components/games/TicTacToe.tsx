"use client";

import { useEffect, useMemo, useState } from "react";
import { Seg, Tally, pick, useScore } from "./shared";

type Mark = "X" | "O";
type Cell = Mark | null;
type Mode = "cpu" | "2p";
type Level = "easy" | "hard";

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function outcome(b: Cell[]): { win: Mark | null; line: number[] | null } | null {
  for (const l of LINES) {
    const [a, c, d] = l;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { win: b[a], line: l };
  }
  return b.every(Boolean) ? { win: null, line: null } : null;
}

/** Perfect play: a win sooner scores higher, a loss later scores higher. */
function minimax(b: Cell[], turn: Mark, me: Mark, depth: number): number {
  const r = outcome(b);
  if (r) return r.win === me ? 10 - depth : r.win ? depth - 10 : 0;
  const scores: number[] = [];
  b.forEach((c, i) => {
    if (c) return;
    b[i] = turn;
    scores.push(minimax(b, turn === "X" ? "O" : "X", me, depth + 1));
    b[i] = null;
  });
  return turn === me ? Math.max(...scores) : Math.min(...scores);
}

function computerMove(b: Cell[], level: Level): number {
  const free = b.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
  if (level === "easy" && Math.random() < 0.55) return pick(free);
  let best = -Infinity;
  let moves: number[] = [];
  for (const i of free) {
    const copy = [...b];
    copy[i] = "O";
    const s = minimax(copy, "X", "O", 1);
    if (s > best) [best, moves] = [s, [i]];
    else if (s === best) moves.push(i);
  }
  return pick(moves);
}

const center = (i: number) => [(i % 3) * 100 + 50, Math.floor(i / 3) * 100 + 50];

function XMark() {
  return (
    <svg viewBox="0 0 100 100" className="ink-x" aria-hidden="true">
      <path pathLength={1} d="M24 22 C40 40, 58 58, 78 79" />
      <path pathLength={1} d="M77 23 C60 39, 42 58, 23 78" style={{ animationDelay: "0.18s" }} />
    </svg>
  );
}
function OMark() {
  return (
    <svg viewBox="0 0 100 100" className="ink-o" aria-hidden="true">
      <path pathLength={1} d="M52 19 C72 18, 83 35, 81 53 C79 72, 63 83, 47 81 C29 79, 17 64, 19 46 C21 29, 35 18, 56 21" />
    </svg>
  );
}

export default function TicTacToe() {
  const [mode, setMode] = useState<Mode>("cpu");
  const [level, setLevel] = useState<Level>("hard");
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [starter, setStarter] = useState<Mark>("X");
  const [turn, setTurn] = useState<Mark>("X");
  const [cpuScore, setCpu, resetCpu] = useScore("xox:cpu", { you: 0, draw: 0, cpu: 0 });
  const [twoScore, setTwo, resetTwo] = useScore("xox:2p", { x: 0, draw: 0, o: 0 });

  const result = useMemo(() => outcome(board), [board]);
  const cpuTurn = mode === "cpu" && turn === "O" && !result;

  // Place a mark, pass the turn, and score the game if it just ended.
  function commit(next: Cell[], placed: Mark) {
    setBoard(next);
    setTurn(placed === "X" ? "O" : "X");
    const r = outcome(next);
    if (!r) return;
    if (mode === "cpu") setCpu((s) => (r.win === "X" ? { ...s, you: s.you + 1 } : r.win === "O" ? { ...s, cpu: s.cpu + 1 } : { ...s, draw: s.draw + 1 }));
    else setTwo((s) => (r.win === "X" ? { ...s, x: s.x + 1 } : r.win === "O" ? { ...s, o: s.o + 1 } : { ...s, draw: s.draw + 1 }));
  }

  // The computer "thinks" for a moment, then draws its O.
  useEffect(() => {
    if (!cpuTurn) return;
    const t = window.setTimeout(() => {
      const next = [...board];
      next[computerMove(board, level)] = "O";
      commit(next, "O");
    }, 520);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cpuTurn, level, board]);

  function play(i: number) {
    if (board[i] || result || cpuTurn) return;
    const next = [...board];
    next[i] = turn;
    commit(next, turn);
  }

  function newGame(nextMode = mode) {
    const s: Mark = starter === "X" ? "O" : "X"; // take turns going first
    setStarter(s);
    setTurn(s);
    setBoard(Array(9).fill(null));
    if (nextMode !== mode) setMode(nextMode);
  }

  const names = mode === "cpu" ? { X: "You", O: "Computer" } : { X: "Player X", O: "Player O" };
  let status: string;
  if (result?.win) status = mode === "cpu" ? (result.win === "X" ? "You win! Nicely done." : "The computer wins this one.") : `${names[result.win]} wins!`;
  else if (result) status = "A draw. The paper wins.";
  else if (cpuTurn) status = "Computer is thinking…";
  else status = mode === "cpu" ? "Your turn. You are X." : `${names[turn]}’s turn.`;

  let strike: string | null = null;
  if (result?.line) {
    const [a, , c] = result.line;
    const [x1, y1] = center(a);
    const [x2, y2] = center(c);
    const dx = Math.sign(x2 - x1) * 34;
    const dy = Math.sign(y2 - y1) * 34;
    strike = `M${x1 - dx} ${y1 - dy} L${x2 + dx} ${y2 + dy}`;
  }

  return (
    <div className="game">
      <div className="controls">
        <Seg label="Opponent" value={mode} onChange={(m) => newGame(m)} options={[{ value: "cpu", label: "vs Computer" }, { value: "2p", label: "2 players" }]} />
        {mode === "cpu" && <Seg label="Difficulty" value={level} onChange={setLevel} options={[{ value: "easy", label: "Easy" }, { value: "hard", label: "Unbeatable" }]} />}
      </div>

      <p className="status" aria-live="polite">{status}</p>

      <div className={`board xox ${result ? "over" : ""}`}>
        <svg className="grid" viewBox="0 0 300 300" aria-hidden="true">
          <path d="M101 10 C99 100, 103 200, 100 290" />
          <path d="M199 8 C202 110, 197 190, 201 292" />
          <path d="M10 99 C110 102, 190 97, 290 101" />
          <path d="M8 201 C100 198, 210 203, 292 199" />
        </svg>
        <div className="cells">
          {board.map((c, i) => (
            <button
              key={i}
              type="button"
              className="cell"
              onClick={() => play(i)}
              disabled={!!c || !!result || cpuTurn}
              aria-label={`Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}: ${c ?? "empty"}`}
            >
              {c === "X" ? <XMark /> : c === "O" ? <OMark /> : null}
            </button>
          ))}
        </div>
        {strike && (
          <svg className="strike" viewBox="0 0 300 300" aria-hidden="true">
            <path pathLength={1} d={strike} />
          </svg>
        )}
      </div>

      <div className="after">
        <button type="button" className="stamp" onClick={() => newGame()}>{result ? "Play again" : "New game"}</button>
      </div>

      <dl className="scores">
        {mode === "cpu" ? (
          <>
            <div><dt>You</dt><dd><Tally n={cpuScore.you} label="You" /></dd></div>
            <div><dt>Draws</dt><dd><Tally n={cpuScore.draw} label="Draws" /></dd></div>
            <div><dt>Computer</dt><dd><Tally n={cpuScore.cpu} label="Computer" /></dd></div>
          </>
        ) : (
          <>
            <div><dt>X</dt><dd><Tally n={twoScore.x} label="Player X" /></dd></div>
            <div><dt>Draws</dt><dd><Tally n={twoScore.draw} label="Draws" /></dd></div>
            <div><dt>O</dt><dd><Tally n={twoScore.o} label="Player O" /></dd></div>
          </>
        )}
      </dl>
      <button type="button" className="linkbtn" onClick={() => (mode === "cpu" ? resetCpu() : resetTwo())}>Rub out the scores</button>
    </div>
  );
}
