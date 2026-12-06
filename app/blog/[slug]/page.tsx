import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Article from "@/components/Article";
import Title from "@/components/Title";
import ReadingProgress from "@/components/ReadingProgress";
import { formatDate, getPost, getPosts } from "@/lib/posts";
import { site } from "@/site.config";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = getPost((await params).slug);
  if (!found) return {};
  const { post } = found;
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/blog/${post.slug}/` },
    openGraph: { type: "article", title: post.title, description: post.summary, publishedTime: post.date, authors: [site.name] },
  };
}

export default async function PostPage({ params }: Props) {
  const found = getPost((await params).slug);
  if (!found) notFound();
  const { post, newer, older } = found;
  return (
    <article>
      <ReadingProgress />
      <Link className="back" href="/blog/">← All posts</Link>
      <Title>{post.title}</Title>
      <p className="meta">
        <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.minutes} min read ·{" "}
        <span>Select text to highlight it. Click a green highlight to remove it.</span>
      </p>
      <Article slug={post.slug} html={post.html} />
      <nav className="pager" aria-label="More posts">
        {older && (
          <Link href={`/blog/${older.slug}/`}>
            <span className="k">← Older</span>
            <span className="t">{older.title}</span>
          </Link>
        )}
        {newer && (
          <Link className="next" href={`/blog/${newer.slug}/`}>
            <span className="k">Newer →</span>
            <span className="t">{newer.title}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}
