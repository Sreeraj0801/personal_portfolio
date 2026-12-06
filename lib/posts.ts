import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked, type TokenizerAndRendererExtension } from "marked";
import { paperClipSvg } from "@/components/Title";

/** Prefix a site path like "/resume.pdf" with the base path (e.g. /personal_portfolio on GitHub Pages). */
export const withBase = (p: string) => (p.startsWith("/") && !p.startsWith("//") ? (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + p : p);

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

export type Post = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  summary: string;
  html: string;
  minutes: number;
};

// Author marks, written in Markdown:
//   ==text==  → yellow highlighter     <mark class="ink">
//   !!text!!  → red pen underline      <mark class="pen">
function markSyntax(name: string, delim: string, className: string): TokenizerAndRendererExtension {
  const d = delim.replace(/[!=]/g, "\\$&");
  const re = new RegExp(`^${d}(?=\\S)([\\s\\S]*?\\S)${d}`);
  return {
    name,
    level: "inline",
    start(src) {
      const i = src.indexOf(delim);
      return i < 0 ? undefined : i;
    },
    tokenizer(src) {
      const m = re.exec(src);
      if (m) return { type: name, raw: m[0], text: m[1], tokens: this.lexer.inlineTokens(m[1]) };
    },
    renderer(token) {
      return `<mark class="${className}">${this.parser.parseInline(token.tokens ?? [])}</mark>`;
    },
  };
}

const md = new Marked({ gfm: true });
md.use({ extensions: [markSyntax("inkMark", "==", "ink"), markSyntax("penMark", "!!", "pen")] });

// A quote that starts with [!NOTE] (or [!TIP]) becomes a note card held by a paper clip:
//   > [!NOTE]
//   > Clear the cache when you change the prompt.
function noteCards(html: string): string {
  return html.replace(
    /<blockquote>\s*<p>\[!(?:NOTE|TIP)\]\s*([\s\S]*?)<\/blockquote>/g,
    `<aside class="note-card">${paperClipSvg}<p>$1</aside>`,
  );
}

/** Markdown for one line of text (used for strings in site.config.ts). */
export function inline(text: string): string {
  return md.parseInline(text) as string;
}

function toISO(d: unknown): string {
  const date = d instanceof Date ? d : new Date(String(d));
  if (Number.isNaN(date.getTime())) throw new Error(`Bad date in a post: ${String(d)}`);
  return date.toISOString().slice(0, 10);
}

let cache: Post[] | null = null;

/** All published posts, newest first. A post with `draft: true` only shows in `npm run dev`. */
export function getPosts(): Post[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const files = fs.readdirSync(POSTS_DIR).filter((f) => /\.mdx?$/.test(f));
  const posts = files
    .map((file) => {
      const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
      const { data, content } = matter(raw);
      if (!data.title || !data.date) throw new Error(`${file} needs a title and a date in its front matter`);
      if (data.draft && process.env.NODE_ENV === "production") return null;
      const words = content.split(/\s+/).filter(Boolean).length;
      return {
        slug: file.replace(/\.mdx?$/, ""),
        title: String(data.title),
        date: toISO(data.date),
        summary: String(data.summary ?? ""),
        // links and images written as /something get the base path too
        html: noteCards(md.parse(content) as string).replace(/(href|src)="(\/(?!\/)[^"]*)"/g, (_, a, p) => `${a}="${withBase(p)}"`),
        minutes: Math.max(1, Math.round(words / 220)),
      } satisfies Post;
    })
    .filter((n): n is Post => n !== null)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)));
  cache = posts;
  return posts;
}

export function getPost(slug: string) {
  const posts = getPosts();
  const i = posts.findIndex((n) => n.slug === slug);
  if (i < 0) return null;
  // List is newest first: "newer" is the one before, "older" the one after.
  return { post: posts[i], newer: posts[i - 1] ?? null, older: posts[i + 1] ?? null };
}

export function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
