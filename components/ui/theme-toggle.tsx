// components/ui/theme-toggle.tsx
"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Evitamos el error de hidratación esperando a que el componente se monte
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
      />
    );
  }

  const isDark = theme === "dark";

  const handleToggle = () => {
    const root = document.documentElement;
    root.classList.add("theme-transition");
    setTheme(isDark ? "light" : "dark");
    window.setTimeout(() => {
      root.classList.remove("theme-transition");
    }, 350);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      title="Cambiar tema"
      aria-label="Cambiar tema"
      className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest text-mimo-on-surface transition-colors duration-200 hover:bg-mimo-primary-container hover:text-mimo-on-primary-container active:scale-95 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-primary-container-dark dark:hover:text-mimo-on-primary-container-dark"
    >
      <Sun
        aria-hidden="true"
        className={`absolute h-4 w-4 transition-all duration-300 ease-out ${
          isDark
            ? "rotate-0 scale-100 opacity-100"
            : "-rotate-90 scale-0 opacity-0"
        }`}
      />
      <Moon
        aria-hidden="true"
        className={`absolute h-4 w-4 transition-all duration-300 ease-out ${
          isDark
            ? "rotate-90 scale-0 opacity-0"
            : "rotate-0 scale-100 opacity-100"
        }`}
      />
      <span className="sr-only">Cambiar tema</span>
    </button>
  );
}