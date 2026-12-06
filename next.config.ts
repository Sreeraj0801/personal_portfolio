import type { NextConfig } from "next";

// `output: "export"` turns the whole site into plain HTML files in /out.
// Host them anywhere (Vercel, Netlify, GitHub Pages, any static host). No server, no database.
// On GitHub Pages the site lives at /personal_portfolio/, so the deploy workflow sets
// BASE_PATH=/personal_portfolio. Locally it stays empty and the site runs at /.
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
