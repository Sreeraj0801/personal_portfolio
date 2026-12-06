"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** A reader highlight: character offsets into the article's text. */
type HL = { s: number; e: number };

function load(key: string): HL[] {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** Wrap each highlighted range in <mark class="hl">, across paragraphs and inline markup. */
function paint(root: HTMLElement, list: HL[]) {
  if (!list.length) return;
  const nodes: { n: Text; start: number }[] = [];
  let pos = 0;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const n = walker.currentNode as Text;
    nodes.push({ n, start: pos });
    pos += n.data.length;
  }
  for (const { n, start } of nodes) {
    const end = start + n.data.length;
    const segs = list
      .filter((h) => h.s < end && h.e > start)
      .map((h) => ({ a: Math.max(h.s, start) - start, b: Math.min(h.e, end) - start, id: h.s }))
      .sort((x, y) => y.a - x.a); // split from the end so earlier offsets stay valid
    for (const sg of segs) {
      if (!n.data.slice(sg.a, sg.b).trim()) continue; // skip line breaks between paragraphs
      const mid = n.splitText(sg.a);
      mid.splitText(sg.b - sg.a);
      const m = document.createElement("mark");
      m.className = "hl";
      m.dataset.id = String(sg.id);
      m.title = "Click to remove";
      mid.parentNode!.insertBefore(m, mid);
      m.appendChild(mid);
    }
  }
}

export default function Article({ slug, html }: { slug: string; html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const key = "hl:" + slug;
  const [hls, setHls] = useState<HL[]>([]);
  const [pop, setPop] = useState<{ x: number; y: number } | null>(null);
  const pending = useRef<HL | null>(null);
  const hideTimer = useRef<number | undefined>(undefined);

  useEffect(() => setHls(load(key)), [key]);

  // Repaint from the clean HTML whenever highlights change.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = html;
    paint(el, hls);
  }, [html, hls]);

  const save = useCallback(
    (next: HL[]) => {
      setHls(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {}
    },
    [key],
  );

  // Show the "Highlight" button when text inside the article is selected.
  useEffect(() => {
    const hideSoon = () => {
      window.clearTimeout(hideTimer.current);
      // a short delay so a tap on the button still lands on touch screens
      hideTimer.current = window.setTimeout(() => {
        setPop(null);
        pending.current = null;
      }, 250);
    };
    const onSelection = () => {
      const el = ref.current;
      const sel = window.getSelection();
      if (!el || !sel || sel.isCollapsed || !sel.rangeCount) return hideSoon();
      const r = sel.getRangeAt(0);
      if (!el.contains(r.commonAncestorContainer)) return hideSoon();
      const text = r.toString();
      if (!text.trim()) return hideSoon();
      const before = document.createRange();
      before.selectNodeContents(el);
      before.setEnd(r.startContainer, r.startOffset);
      const s = before.toString().length;
      pending.current = { s, e: s + text.length };
      window.clearTimeout(hideTimer.current);
      const box = r.getBoundingClientRect();
      // On phones the system copy menu sits above the selection, so ours goes below.
      const touch = window.matchMedia("(pointer: coarse)").matches;
      setPop({
        x: Math.max(8, Math.min(window.innerWidth - 120, box.left + box.width / 2 - 50)),
        y: touch ? Math.min(window.innerHeight - 56, box.bottom + 16) : Math.max(8, box.top - 50),
      });
    };
    const onScroll = () => setPop(null);
    document.addEventListener("selectionchange", onSelection);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("selectionchange", onSelection);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(hideTimer.current);
    };
  }, []);

  function addHighlight() {
    const p = pending.current;
    if (!p) return;
    let { s, e } = p;
    const rest = hls.filter((h) => {
      if (h.s <= e && h.e >= s) {
        s = Math.min(s, h.s);
        e = Math.max(e, h.e);
        return false;
      }
      return true;
    });
    save([...rest, { s, e }].sort((a, b) => a.s - b.s));
    window.getSelection()?.removeAllRanges();
    pending.current = null;
    setPop(null);
  }

  function onClick(ev: React.MouseEvent) {
    const m = (ev.target as HTMLElement).closest("mark.hl") as HTMLElement | null;
    if (!m || !window.getSelection()?.isCollapsed) return;
    const id = Number(m.dataset.id);
    save(hls.filter((h) => h.s !== id));
  }

  return (
    <>
      <div className="prose" ref={ref} onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />
      {hls.length > 0 && (
        <p className="small">
          <button className="linkbtn" type="button" onClick={() => save([])}>
            Clear my highlights ({hls.length})
          </button>
        </p>
      )}
      {pop && (
        <button
          className="pop"
          type="button"
          style={{ left: pop.x, top: pop.y }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={addHighlight}
        >
          Highlight
        </button>
      )}
    </>
  );
}
