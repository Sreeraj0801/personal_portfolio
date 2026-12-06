"use client";

import { useEffect, useRef, useState } from "react";
import TicTacToe from "./TicTacToe";
import DotsAndBoxes from "./DotsAndBoxes";
import Hangman from "./Hangman";

const GAMES = [
  { id: "xox", label: "XOX", title: "Noughts & Crosses", how: "Get three in a row before the other side does.", Game: TicTacToe },
  { id: "dots", label: "Dots & Boxes", title: "Dots & Boxes", how: "Draw lines between dots. Close a box to claim it and go again. Most boxes wins.", Game: DotsAndBoxes },
  { id: "hangman", label: "Hangman", title: "Hangman", how: "Guess the word one letter at a time. Tap the letters or type them.", Game: Hangman },
] as const;
type Id = (typeof GAMES)[number]["id"];

export default function Games() {
  const [active, setActive] = useState<Id>("xox");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // #dots or #hangman in the URL opens that game, so a game can be linked to.
  useEffect(() => {
    const h = location.hash.slice(1);
    if (GAMES.some((g) => g.id === h)) setActive(h as Id);
  }, []);

  function open(id: Id) {
    setActive(id);
    history.replaceState(null, "", "#" + id);
  }

  function onKey(e: React.KeyboardEvent, i: number) {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    const j = (i + d + GAMES.length) % GAMES.length;
    open(GAMES[j].id);
    tabs.current[j]?.focus();
  }

  const g = GAMES.find((x) => x.id === active)!;
  return (
    <>
      <div className="tabs" role="tablist" aria-label="Games">
        {GAMES.map((x, i) => (
          <button
            key={x.id}
            ref={(el) => { tabs.current[i] = el; }}
            role="tab"
            id={`tab-${x.id}`}
            aria-selected={x.id === active}
            aria-controls={`panel-${x.id}`}
            tabIndex={x.id === active ? 0 : -1}
            onClick={() => open(x.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {x.label}
          </button>
        ))}
      </div>
      <section role="tabpanel" id={`panel-${g.id}`} aria-labelledby={`tab-${g.id}`} className="panel">
        <h2 className="squiggle">{g.title}</h2>
        <p className="meta how">{g.how}</p>
        <g.Game key={g.id} />
      </section>
    </>
  );
}
