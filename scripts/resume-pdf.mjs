// Builds the site, prints the About page to public/resume.pdf with headless Chrome,
// and copies the PDF into out/ so it ships with the site.   Usage: npm run resume
import { execFile, execSync } from "node:child_process";
import { promisify } from "node:util";
import { createServer } from "node:http";
import { readFile, copyFile } from "node:fs/promises";
import path from "node:path";
import { existsSync, mkdtempSync, mkdirSync, rmSync } from "node:fs";
import os from "node:os";

const CHROME = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
].find((p) => p && existsSync(p));
if (!CHROME) throw new Error("Chrome not found. Set CHROME_PATH to your Chrome/Chromium binary.");

const OUT = path.resolve("out");
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".pdf": "application/pdf" };

execSync("npx next build", { stdio: "inherit" });

const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  try {
    const body = await readFile(path.join(OUT, p));
    res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(0);
const port = server.address().port;

mkdirSync("public", { recursive: true });
const pdf = path.resolve("public/resume.pdf");
const profile = mkdtempSync(path.join(os.tmpdir(), "resume-chrome-"));
await promisify(execFile)(CHROME, [
  "--headless=new",
  "--disable-gpu",
  "--no-pdf-header-footer",
  "--run-all-compositor-stages-before-draw",
  "--virtual-time-budget=4000",
  "--no-first-run",
  `--user-data-dir=${profile}`,
  `--print-to-pdf=${pdf}`,
  `http://localhost:${port}/`,
], { timeout: 60000 });
server.close();
rmSync(profile, { recursive: true, force: true });

await copyFile(pdf, path.join(OUT, "resume.pdf"));
console.log("✓ Wrote public/resume.pdf (and copied it into out/)");
