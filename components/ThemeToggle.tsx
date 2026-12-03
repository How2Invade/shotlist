"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

// Switches the "dark" class on <html>. All colours are CSS variables, so that one class flips the whole app.
export default function ThemeToggle() {
  const [dark, setDark] = useState(true);

  // on first load, use the saved choice, or the system setting if there is none
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("theme");
    } catch {}
    setDark(saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  }, [dark]);

  return (
    <button className="icon-btn" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={() => setDark(!dark)}>
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
