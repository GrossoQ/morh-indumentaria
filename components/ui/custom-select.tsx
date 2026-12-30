// components/ui/custom-select.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type SelectOption = {
  value: string;
  label: string;
};

type CustomSelectProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly SelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  buttonClassName?: string;
  align?: "left" | "right";
};

export function CustomSelect({
  id,
  value,
  onChange,
  options,
  placeholder = "Seleccionar...",
  ariaLabel,
  className,
  buttonClassName,
  align = "left",
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedLabel =
    options.find((o) => o.value === value)?.label ?? placeholder;

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const handleSelect = (nextValue: string) => {
    setOpen(false);
    if (nextValue !== value) {
      onChange(nextValue);
    }
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        id={id}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={cn(
          "inline-flex w-full items-center justify-between gap-2 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-4 py-2 font-body text-body-sm text-mimo-on-surface transition-colors duration-150 hover:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:border-mimo-primary-dark",
          buttonClassName
        )}
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-mimo-on-surface-variant transition-transform duration-200 dark:text-mimo-on-surface-variant-dark",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      <ul
        role="listbox"
        className={cn(
          "absolute top-full z-40 mt-2 max-h-60 min-w-full overflow-y-auto rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-1.5 shadow-mimo transition-all duration-150 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark",
          align === "right" ? "right-0" : "left-0",
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible pointer-events-none -translate-y-1 opacity-0"
        )}
      >
        {options.map((o) => {
          const active = o.value === value;
          return (
            <li key={o.value} role="option" aria-selected={active}>
              <button
                type="button"
                onClick={() => handleSelect(o.value)}
                className={cn(
                  "flex w-full items-center justify-between gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-left font-body text-body-sm transition-colors duration-150",
                  active
                    ? "bg-mimo-primary-container font-medium text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark"
                    : "text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
                )}
              >
                <span>{o.label}</span>
                {active && (
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
