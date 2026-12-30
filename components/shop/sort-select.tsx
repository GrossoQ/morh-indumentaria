// components/shop/sort-select.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ChevronDown, Check } from "lucide-react";

const ORDER_OPTIONS = [
  { value: "relevancia", label: "Más elegidos" },
  { value: "precio-asc", label: "Menor precio" },
  { value: "precio-desc", label: "Mayor precio" },
  { value: "novedades", label: "Novedades" },
  { value: "ofertas", label: "Ofertas primero" },
] as const;

export function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get("orden") || "relevancia";
  const currentLabel =
    ORDER_OPTIONS.find((o) => o.value === current)?.label ?? ORDER_OPTIONS[0].label;

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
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

  const onSelect = (value: string) => {
    setOpen(false);
    if (value === current) return;
    const params = new URLSearchParams(searchParams.toString());
    if (value === "relevancia") params.delete("orden");
    else params.set("orden", value);
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <div ref={containerRef} className="relative flex items-center gap-3">
      <span className="whitespace-nowrap font-label text-label-lg text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
        Ordenar por
      </span>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="inline-flex min-w-[168px] items-center justify-between gap-2 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-4 py-2 font-body text-body-sm text-mimo-on-surface transition-colors duration-150 hover:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:border-mimo-primary-dark"
        >
          <span>{currentLabel}</span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-mimo-on-surface-variant transition-transform duration-200 dark:text-mimo-on-surface-variant-dark ${
              open ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        <ul
          role="listbox"
          aria-label="Ordenar productos"
          className={`absolute right-0 top-full z-30 mt-2 min-w-[190px] overflow-hidden rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-1.5 shadow-mimo transition-all duration-150 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark ${
            open
              ? "visible translate-y-0 opacity-100"
              : "invisible pointer-events-none -translate-y-1 opacity-0"
          }`}
        >
          {ORDER_OPTIONS.map((o) => {
            const active = o.value === current;
            return (
              <li key={o.value} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => onSelect(o.value)}
                  className={`flex w-full items-center justify-between gap-2 rounded-full px-3.5 py-2 text-left font-body text-body-sm transition-colors duration-150 ${
                    active
                      ? "bg-mimo-primary-container text-mimo-on-primary-container font-medium dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark"
                      : "text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
                  }`}
                >
                  <span>{o.label}</span>
                  {active && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}