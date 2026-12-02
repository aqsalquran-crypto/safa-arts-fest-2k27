
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useTheme } from "@/components/theme-provider";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Daily Quiz", href: "/daily-quiz" },
  { name: "Participants", href: "/participants" },
  { name: "Teams", href: "/teams" },
  { name: "Competition", href: "/competitions" },
  { name: "Results", href: "/results" },
  { name: "Leaderboard", href: "/leaderboard" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <nav
      className="relative z-50 border-b px-5 py-5 backdrop-blur-md sm:px-10"
      style={{
        backgroundColor: "var(--nav-background)",
        borderColor: "var(--border)",
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <Link
          href="/"
          className="shrink-0 text-xl font-extrabold tracking-wide text-green-500"
          onClick={() => setMenuOpen(false)}
        >
          AQSA{" "}
          <span style={{ color: "var(--foreground)" }}>2026-27</span>
        </Link>

        <div className="hidden items-center gap-2 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium transition"
              style={{
                backgroundColor:
                  pathname === link.href ? "var(--hover)" : "transparent",
                color:
                  pathname === link.href ? "#16a34a" : "var(--muted)",
              }}
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition"
            style={{
              color: "var(--foreground)",
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            <span className="text-lg">
              {theme === "dark" ? "☀️" : "🌙"}
            </span>
            <span className="hidden sm:inline">
              {theme === "dark" ? "Light" : "Dark"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg border px-4 py-2 text-xl lg:hidden"
            style={{
              color: "var(--foreground)",
              borderColor: "var(--border)",
            }}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          className="mt-5 grid grid-cols-2 gap-2 border-t pt-5 lg:hidden"
          style={{ borderColor: "var(--border)" }}
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-4 py-3 text-sm font-medium"
              style={{
                backgroundColor:
                  pathname === link.href
                    ? "var(--hover)"
                    : "var(--surface-muted)",
                color:
                  pathname === link.href ? "#16a34a" : "var(--foreground)",
              }}
            >
              {link.name}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
