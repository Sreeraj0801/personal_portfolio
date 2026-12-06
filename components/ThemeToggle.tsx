"use client";

import { useEffect, useState } from "react";

type Theme = "paper" | "blueprint";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("paper");

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "blueprint" ? "blueprint" : "paper");
  }, []);

  function toggle() {
    const next: Theme = theme === "paper" ? "blueprint" : "paper";
    if (next === "blueprint") document.documentElement.dataset.theme = "blueprint";
    else delete document.documentElement.dataset.theme;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "blueprint" ? "#10284a" : "#fafcfd");
    setTheme(next);
  }

  return (
    <button className="linkbtn" type="button" onClick={toggle}>
      {theme === "paper" ? "Switch to blueprint" : "Switch to paper"}
    </button>
  );
}
