// components/shop/filters.tsx
"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { SlidersHorizontal, X, Ruler } from "lucide-react";

const SIZES = ["S", "M", "L", "XL", "Único"];
const ESTILOS = [
  { label: "Femenino", value: "FEMENINO" },
  { label: "Masculino", value: "MASCULINO" },
  { label: "Unisex", value: "UNISEX" },
];
const PATTERNS = [
  { label: "Estampado", value: "ESTAMPADO" },
  { label: "Liso", value: "LISO" },
];
const SEXOS = [
  { label: "Mujer", value: "MUJER" },
  { label: "Hombre", value: "HOMBRE" },
];
const GARMENTS = [
  { label: "Conjuntos", value: "CONJUNTO" },
  { label: "Chaquetas", value: "JACKET" },
  { label: "Pantalones", value: "PANTS" },
];

const LABELS: Record<string, Record<string, string>> = {
  tipo: Object.fromEntries(GARMENTS.map((g) => [g.value, g.label])),
  genero: Object.fromEntries(ESTILOS.map((e) => [e.value, e.label])),
  patron: Object.fromEntries(PATTERNS.map((p) => [p.value, p.label])),
  sexo: Object.fromEntries(SEXOS.map((s) => [s.value, s.label])),
};

const FILTER_KEYS = ["tipo", "genero", "patron", "sexo", "talle", "color"] as const;

function ChipGroup({
  title,
  options,
  current,
  onSelect,
  horizontal = false,
}: {
  title: string;
  options: { label: string; value: string; swatch?: string }[];
  current: string | null;
  onSelect: (value: string | null) => void;
  horizontal?: boolean;
}) {
  return (
    <div>
      <h3 className="mb-2 font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
        {title}
      </h3>
      <div
        className={
          horizontal
            ? "flex items-center gap-2 overflow-x-auto pb-1"
            : "flex flex-wrap gap-2"
        }
      >
        {options.map((o) => {
          const active = current === o.value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(active ? null : o.value)}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 font-label text-label-sm transition-all duration-150 active:scale-95 ${
                active
                  ? "bg-mimo-primary text-mimo-on-primary dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark"
                  : "border border-mimo-outline-variant bg-mimo-surface-container-lowest text-mimo-on-surface hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
              }`}
            >
              {o.swatch && (
                <span
                  className="h-3 w-3 rounded-full border border-mimo-outline-variant dark:border-mimo-outline-variant-dark"
                  style={{ backgroundColor: o.swatch }}
                  aria-hidden="true"
                />
              )}
              <span>{o.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Filters({
  availableColors = [],
  currentOrder = "relevancia",
}: {
  availableColors?: string[];
  currentOrder?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);

  const currentGender = searchParams.get("genero");
  const currentPattern = searchParams.get("patron");
  const currentSize = searchParams.get("talle");
  const currentGarment = searchParams.get("tipo");
  const currentSexo = searchParams.get("sexo");
  const currentColor = searchParams.get("color");
  const currentQuery = searchParams.get("q");

  const activeFilters = FILTER_KEYS.filter((k) => searchParams.get(k));
  const hasAnyFilter = activeFilters.length > 0 || Boolean(currentQuery);

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());

    if (key === "genero") params.delete("sexo");
    params.delete("page");

    if (value) params.set(key, value);
    else params.delete(key);

    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const clearFilters = () => {
    router.push(pathname, { scroll: false });
    setIsOpen(false);
  };

  return (
    <>
      {/* ================= MOBILE ================= */}
      <div className="flex flex-col gap-2.5 md:hidden">
        {/* Barra compacta: Filtros + Limpiar */}
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm uppercase tracking-wide text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Filtrar
          </span>
          {hasAnyFilter && (
            <button
              type="button"
              onClick={clearFilters}
              className="font-label text-label-sm text-mimo-primary underline dark:text-mimo-primary-dark"
            >
              Limpiar
            </button>
          )}
        </div>

        {/* Chips de filtros activos (si hay) */}
        {hasAnyFilter && (
          <ul className="flex flex-wrap gap-1.5">
            {currentQuery && (
              <li>
                <button
                  type="button"
                  onClick={() => updateFilter("q", null)}
                  aria-label={`Quitar búsqueda ${currentQuery}`}
                  className="inline-flex items-center gap-1 rounded-full bg-mimo-primary-container py-0.5 pl-2.5 pr-1.5 text-xs font-medium text-mimo-on-primary-container hover:opacity-90 dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark"
                >
                  &ldquo;{currentQuery}&rdquo;
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </li>
            )}
            {activeFilters.map((key) => {
              const value = searchParams.get(key)!;
              const label = LABELS[key]?.[value] ?? value;
              return (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => updateFilter(key, null)}
                    aria-label={`Quitar filtro ${label}`}
                    className="inline-flex items-center gap-1 rounded-full bg-mimo-primary-container py-0.5 pl-2.5 pr-1.5 text-xs font-medium text-mimo-on-primary-container hover:opacity-90 dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark"
                  >
                    {key === "talle" ? `Talle ${label}` : label}
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {/* Color: una sola línea con scroll horizontal */}
        {availableColors.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="shrink-0 font-label text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              Color:
            </span>
            {availableColors.map((c) => {
              const active = currentColor === c;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateFilter("color", active ? null : c)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 font-label text-label-sm transition-colors duration-150 ${
                    active
                      ? "bg-mimo-primary text-mimo-on-primary dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark"
                      : "border border-mimo-outline-variant bg-mimo-surface-container-lowest text-mimo-on-surface dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        )}

        {/* Talle: una sola línea con scroll horizontal */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <span className="shrink-0 font-label text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Talle:
          </span>
          {SIZES.map((size) => {
            const active = currentSize === size;
            return (
              <button
                key={size}
                type="button"
                aria-pressed={active}
                onClick={() => updateFilter("talle", active ? null : size)}
                className={`shrink-0 rounded-full px-3 py-1 font-mono text-label-sm transition-colors duration-150 ${
                  active
                    ? "bg-mimo-primary text-mimo-on-primary dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark"
                    : "border border-mimo-outline-variant bg-mimo-surface-container-lowest text-mimo-on-surface dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>

        {/* Tip de talles: compacto, en una línea */}
        <div className="flex items-center gap-2 rounded-mimo-md bg-mimo-lilac-container px-3 py-2 text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark">
          <Ruler className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <p className="min-w-0 truncate font-body text-label-sm">
            ¿Dudas con tu talle?{" "}
            <Link href="/#guia-talles" className="font-label underline">
              Mirá la guía
            </Link>
          </p>
        </div>
      </div>

      {/* ================= DESKTOP ================= */}
      <aside
        aria-label="Filtros de catálogo"
        className="hidden w-full shrink-0 md:sticky md:top-24 md:block md:w-72 md:self-start"
      >
        <div className="flex max-h-[calc(100vh-7rem)] flex-col gap-6 overflow-y-auto rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-sm dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          {/* Título + Limpiar */}
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Filtros
            </h2>
            {hasAnyFilter && (
              <button
                type="button"
                onClick={clearFilters}
                className="font-label text-body-sm text-mimo-primary hover:underline dark:text-mimo-primary-dark"
              >
                Limpiar todo
              </button>
            )}
          </div>

          {/* Filtros activos */}
          {hasAnyFilter && (
            <ul className="flex flex-wrap gap-2">
              {currentQuery && (
                <li>
                  <button
                    type="button"
                    onClick={() => updateFilter("q", null)}
                    aria-label={`Quitar búsqueda ${currentQuery}`}
                    className="inline-flex items-center gap-1 rounded-full bg-mimo-primary-container py-1 pl-3 pr-2 text-xs font-medium text-mimo-on-primary-container hover:opacity-90 dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark"
                  >
                    &ldquo;{currentQuery}&rdquo;
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              )}
              {activeFilters.map((key) => {
                const value = searchParams.get(key)!;
                const label = LABELS[key]?.[value] ?? value;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => updateFilter(key, null)}
                      aria-label={`Quitar filtro ${label}`}
                      className="inline-flex items-center gap-1 rounded-full bg-mimo-primary-container py-1 pl-3 pr-2 text-xs font-medium text-mimo-on-primary-container hover:opacity-90 dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark"
                    >
                      {key === "talle" ? `Talle ${label}` : label}
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Color */}
          {availableColors.length > 0 && (
            <ChipGroup
              title="Color"
              options={availableColors.map((c) => ({ label: c, value: c }))}
              current={currentColor}
              onSelect={(v) => updateFilter("color", v)}
            />
          )}

          {/* Talle */}
          <div className="border-t border-mimo-outline-variant pt-4 dark:border-mimo-outline-variant-dark">
            <h3 className="mb-2 font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Talle
            </h3>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((size) => {
                const active = currentSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      updateFilter("talle", active ? null : size)
                    }
                    className={`h-8 min-w-[40px] rounded-full px-3 font-mono text-label-sm transition-colors duration-150 ${
                      active
                        ? "bg-mimo-primary text-mimo-on-primary dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark"
                        : "border border-mimo-outline-variant bg-mimo-surface-container-lowest text-mimo-on-surface hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tipo de prenda */}
          <div className="border-t border-mimo-outline-variant pt-4 dark:border-mimo-outline-variant-dark">
            <ChipGroup
              title="Tipo de prenda"
              options={GARMENTS}
              current={currentGarment}
              onSelect={(v) => updateFilter("tipo", v)}
            />
          </div>

          {/* Estilo */}
          <div className="space-y-3 border-t border-mimo-outline-variant pt-4 dark:border-mimo-outline-variant-dark">
            <ChipGroup
              title="Estilo"
              options={ESTILOS}
              current={currentGender}
              onSelect={(v) => updateFilter("genero", v)}
            />
            <div className="flex flex-wrap gap-2">
              {PATTERNS.map((p) => {
                const active = currentPattern === p.value;
                return (
                  <button
                    key={p.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateFilter("patron", active ? null : p.value)}
                    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 font-label text-label-sm transition-all duration-150 active:scale-95 ${
                      active
                        ? "bg-mimo-primary text-mimo-on-primary dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark"
                        : "border border-mimo-outline-variant bg-mimo-surface-container-lowest text-mimo-on-surface hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Contextura Física (si hay estilo o estampado/liso) */}
          {(currentGender || currentPattern) && (
            <div className="border-t border-mimo-outline-variant pt-4 dark:border-mimo-outline-variant-dark">
              <ChipGroup
                title="Contextura Física"
                options={SEXOS}
                current={currentSexo}
                onSelect={(v) => updateFilter("sexo", v)}
              />
            </div>
          )}

          {/* Tip de talles */}
          <div className="flex items-start gap-2.5 rounded-mimo-md bg-mimo-lilac-container p-4 text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark">
            <Ruler className="h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="min-w-0 text-pretty font-body text-body-sm">
              ¿Dudas con tu talle?{" "}
              <Link
                href="/#guia-talles"
                className="font-label underline"
              >
                Mirá la guía de talles
              </Link>
              .
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}