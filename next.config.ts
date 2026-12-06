import type { NextConfig } from "next";

// `output: "export"` turns the whole site into plain HTML files in /out.
// Host them anywhere (Vercel, Netlify, GitHub Pages, any static host). No server, no database.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
