import type { Metadata, Viewport } from "next";
import { Literata } from "next/font/google";
import { site } from "@/site.config";
import Header from "@/components/Header";
import ThemeToggle from "@/components/ThemeToggle";
import "./globals.css";

const serif = Literata({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", locale: "en_GB" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fafcfd",
};

// Runs before the page paints so a saved Blueprint choice never flashes Paper first.
// Paper is the default for everyone.
const themeScript = `try{if(localStorage.getItem("theme")==="blueprint")document.documentElement.dataset.theme="blueprint"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={serif.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <div className="page">
          <Header name={site.name} />
          <main id="main">{children}</main>
          <footer className="foot">
            <span>© {new Date().getFullYear()} {site.name}</span>
            <ThemeToggle />
          </footer>
        </div>
      </body>
    </html>
  );
}
