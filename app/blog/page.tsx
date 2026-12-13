import type { Metadata } from "next";
import Link from "next/link";
import { formatDate, getPosts } from "@/lib/posts";
import Title from "@/components/Title";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on what I read, learn and get curious about, written by me. Open a post and select any text to highlight it.",
};

export default function Blog() {
  const posts = getPosts();
  const years = [...new Set(posts.map((n) => n.date.slice(0, 4)))];
  return (
    <>
      <Title>Blog</Title>
      <p className="intro">
        Notes on what I read, learn and get curious about, written by me. Open a post and select any text to highlight it.
      </p>
      {posts.length === 0 && <p>No posts yet.</p>}
      {years.map((y) => (
        <section key={y}>
          {years.length > 1 && <h2 className="year">{y}</h2>}
          {posts
            .filter((n) => n.date.startsWith(y))
            .map((n) => (
              <article className="entry" key={n.slug}>
                <div className="meta">
                  <time dateTime={n.date}>{formatDate(n.date)}</time> · {n.minutes} min read
                </div>
                <h2><Link href={`/blog/${n.slug}/`}>{n.title}</Link></h2>
                <p>
                  {n.summary}{" "}
                  <Link className="more" href={`/blog/${n.slug}/`} aria-label={`Read more: ${n.title}`}>Read more →</Link>
                </p>
              </article>
            ))}
        </section>
      ))}
    </>
  );
}
