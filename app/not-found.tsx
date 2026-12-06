import Link from "next/link";
import Title from "@/components/Title";

export default function NotFound() {
  return (
    <>
      <Title>Page not found</Title>
      <p className="intro">This page was torn out of the notebook, or it never existed.</p>
      <p><Link href="/blog/">Browse the posts</Link> or go <Link href="/">back to the start</Link>.</p>
    </>
  );
}
