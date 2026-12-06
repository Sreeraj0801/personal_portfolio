import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/posts";
import { site } from "@/site.config";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.url}/` },
    { url: `${site.url}/blog/` },
    { url: `${site.url}/games/` },
    ...getPosts().map((n) => ({ url: `${site.url}/blog/${n.slug}/`, lastModified: n.date })),
  ];
}
