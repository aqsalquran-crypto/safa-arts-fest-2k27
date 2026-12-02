
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type Theme = "light" | "dark";

type ThemeContextType = {
  theme: Theme;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let savedTheme: Theme = "dark";

    try {
      savedTheme =
        localStorage.getItem("waqoolu-theme") === "light"
          ? "light"
          : "dark";
    } catch {
      // Use dark mode if local storage is unavailable.
    }

    document.documentElement.setAttribute("data-theme", savedTheme);
    setTheme(savedTheme);
    setMounted(true);
  }, []);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";

    document.documentElement.setAttribute("data-theme", nextTheme);

    try {
      localStorage.setItem("waqoolu-theme", nextTheme);
    } catch {
      // The current page can still change theme.
    }

    setTheme(nextTheme);
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {mounted && children}
      {!mounted && children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
