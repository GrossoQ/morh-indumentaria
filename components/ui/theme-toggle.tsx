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

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      title="Cambiar tema"
      aria-label="Cambiar tema"
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest text-mimo-on-surface transition-colors hover:bg-mimo-primary-container hover:text-mimo-on-primary-container dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-primary-container-dark dark:hover:text-mimo-on-primary-container-dark"
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
      <span className="sr-only">Cambiar tema</span>
    </button>
  );
}