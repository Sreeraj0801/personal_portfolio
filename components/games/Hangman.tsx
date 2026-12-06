"use client";

import { useCallback, useEffect, useState } from "react";
import { Tally, pick, useScore } from "./shared";

const WORDS = [
  { w: "REACT", h: "A library for building user interfaces" },
  { w: "KAFKA", h: "Streams events from one service to another" },
  { w: "CACHE", h: "Keeps an answer so you don’t ask twice" },
  { w: "PROMPT", h: "What you hand to a language model" },
  { w: "DEPLOY", h: "Send it to production" },
  { w: "PIPELINE", h: "Data flows through it, step by step" },
  { w: "TYPESCRIPT", h: "JavaScript, with types" },
  { w: "DATABASE", h: "Where the rows live" },
  { w: "HANDOVER", h: "Done when someone else can ship" },
  { w: "MARKDOWN", h: "These blog posts are written in it" },
  { w: "BROWSER", h: "You are reading this in one" },
  { w: "FUNCTION", h: "Takes input, gives output" },
  { w: "REFACTOR", h: "Same behaviour, cleaner code" },
  { w: "SERVER", h: "Answers requests all day" },
  { w: "NOTEBOOK", h: "Paper with lines, or a page of code cells" },
  { w: "PENCIL", h: "Writes, and can be rubbed out" },
];
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const MAX = 6;

// Drawn one stroke per wrong guess.
const PARTS = [
  <circle key="head" cx="120" cy="62" r="14" pathLength={1} />,
  <path key="body" d="M120 76 L121 120" pathLength={1} />,
  <path key="arm1" d="M120 88 L102 106" pathLength={1} />,
  <path key="arm2" d="M120 88 L139 105" pathLength={1} />,
  <path key="leg1" d="M121 120 L106 146" pathLength={1} />,
  <path key="leg2" d="M121 120 L137 147" pathLength={1} />,
];

export default function Hangman() {
  const [entry, setEntry] = useState<(typeof WORDS)[number] | null>(null);
  const [guessed, setGuessed] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore, reset] = useScore("hangman", { won: 0, lost: 0, streak: 0, best: 0 });

  const newWord = useCallback(() => {
    setEntry((prev) => pick(WORDS.filter((x) => x.w !== prev?.w)));
    setGuessed([]);
    setShowHint(false);
  }, []);
  useEffect(() => newWord(), [newWord]); // pick on the client, so every visit is different

  const word = entry?.w ?? "";
  const wrong = guessed.filter((l) => !word.includes(l)).length;
  const won = !!word && word.split("").every((l) => guessed.includes(l));
  const lost = wrong >= MAX;
  const over = won || lost;

  const guess = useCallback(
    (l: string) => {
      if (!word || over || guessed.includes(l)) return;
      const next = [...guessed, l];
      setGuessed(next);
      const nowWon = word.split("").every((x) => next.includes(x));
      const nowLost = next.filter((x) => !word.includes(x)).length >= MAX;
      if (nowWon) setScore((s) => ({ ...s, won: s.won + 1, streak: s.streak + 1, best: Math.max(s.best, s.streak + 1) }));
      if (nowLost) setScore((s) => ({ ...s, lost: s.lost + 1, streak: 0 }));
    },
    [word, over, guessed, setScore],
  );

  // Typing on a keyboard works too.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement)?.closest?.("input, textarea")) return;
      if (e.key === "Enter" && over) return newWord();
      const l = e.key.toUpperCase();
      if (/^[A-Z]$/.test(l)) guess(l);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [guess, newWord, over]);

  const status = !word
    ? "Picking a word…"
    : won
      ? `You got it! ${score.streak > 1 ? `${score.streak} in a row.` : ""}`
      : lost
        ? `Out of guesses. The word was ${word}.`
        : `${MAX - wrong} wrong ${MAX - wrong === 1 ? "guess" : "guesses"} left.`;

  return (
    <div className="game">
      <p className="status" aria-live="polite">{status}</p>

      <div className="hangman">
        <svg className="board gallows" viewBox="0 0 180 170" aria-hidden="true">
          <path className="frame" d="M20 160 L110 161 M44 160 L45 18 L121 17 L120 48 M45 44 L70 18" />
          <g className={`figure ${lost ? "lost" : ""}`}>{PARTS.slice(0, wrong)}</g>
        </svg>

        <div>
          <p className="word" aria-label={over ? `The word is ${word}` : `${word.length} letters`}>
            {word.split("").map((l, i) => (
              <span key={i} className={guessed.includes(l) ? "got" : lost ? "missed" : ""}>
                {guessed.includes(l) || lost ? l : " "}
              </span>
            ))}
          </p>
          <p className="small">
            {showHint || over ? (
              <span className="meta">Hint: {entry?.h}</span>
            ) : (
              <button type="button" className="linkbtn" onClick={() => setShowHint(true)}>Show a hint</button>
            )}
          </p>
        </div>
      </div>

      <div className="keys" role="group" aria-label="Letters">
        {LETTERS.map((l) => {
          const used = guessed.includes(l);
          const hit = used && word.includes(l);
          return (
            <button key={l} type="button" onClick={() => guess(l)} disabled={used || over || !word} className={used ? (hit ? "hit" : "miss") : ""} aria-label={`${l}${used ? (hit ? ", in the word" : ", not in the word") : ""}`}>
              {l}
            </button>
          );
        })}
      </div>

      <div className="after">
        <button type="button" className="stamp" onClick={newWord}>{over ? "Next word" : "Skip word"}</button>
      </div>

      <dl className="scores">
        <div><dt>Solved</dt><dd><Tally n={score.won} label="Solved" /></dd></div>
        <div><dt>Missed</dt><dd><Tally n={score.lost} label="Missed" /></dd></div>
        <div><dt>Best streak</dt><dd><span className="tally-num">{score.best}</span></dd></div>
      </dl>
      <button type="button" className="linkbtn" onClick={reset}>Rub out the scores</button>
    </div>
  );
}
