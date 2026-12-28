// components/shop/filters.tsx
"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";

// Solo talles del S al XXL
const SIZES = ["S", "M", "L", "XL", "XXL"];
// Género simple
const ESTILOS = [
  { label: "Femenino", value: "FEMENINO" },
  { label: "Masculino", value: "MASCULINO" },
  { label: "Unisex", value: "UNISEX" },
];
// Sexo Hombre o Mujer
const SEXOS = [
  { label: "Mujer", value: "MUJER" },
  { label: "Hombre", value: "HOMBRE" },
];
// Tipo de prenda
const GARMENTS = [
  { label: "Conjuntos", value: "CONJUNTO" },
  { label: "Chaquetas", value: "JACKET" },
  { label: "Pantalones", value: "PANTS" },
];

const LABELS: Record<string, Record<string, string>> = {
  tipo: Object.fromEntries(GARMENTS.map((g) => [g.value, g.label])),
  genero: Object.fromEntries(ESTILOS.map((e) => [e.value, e.label])),
  sexo: Object.fromEntries(SEXOS.map((s) => [s.value, s.label])),
};

const FILTER_KEYS = ["tipo", "genero", "sexo", "talle"] as const;

function RadioGroup({
  title,
  name,
  options,
  current,
  onChange,
}: {
  title: string;
  name: string;
  options: { label: string; value: string }[];
  current: string | null;
  onChange: (value: string | null) => void;
}) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-gray-900 dark:text-white">
        {title}
      </h3>
      <div className="space-y-0.5">
        {options.map((o) => (
          <label
            key={o.value}
            className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg px-1 hover:bg-gray-50 md:min-h-8 dark:hover:bg-gray-800/50"
          >
            <input
              type="radio"
              name={name}
              checked={current === o.value}
              // onChange no dispara al des-seleccionar un radio: se usa onClick
              onChange={() => onChange(o.value)}
              onClick={() => current === o.value && onChange(null)}
              className="h-4 w-4 text-brand-600 focus:ring-brand-500 dark:border-gray-600 dark:bg-gray-800"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function Filters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);

  const currentGender = searchParams.get("genero");
  const currentSize = searchParams.get("talle");
  const currentGarment = searchParams.get("tipo");
  const currentSexo = searchParams.get("sexo");
  const currentQuery = searchParams.get("q");

  const activeFilters = FILTER_KEYS.filter((k) => searchParams.get(k));
  const hasAnyFilter = activeFilters.length > 0 || Boolean(currentQuery);

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());

    // Si cambia el género, reseteamos el sexo
    if (key === "genero") params.delete("sexo");
    // Al filtrar, volver a la primera página
    params.delete("page");

    if (value) params.set(key, value);
    else params.delete(key);

    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    setIsOpen(false); // en mobile, cierra el panel para ver los resultados
  };

  const clearFilters = () => {
    router.push(pathname, { scroll: false });
    setIsOpen(false);
  };

  return (
    <div className="w-full shrink-0 md:sticky md:top-24 md:w-64 md:self-start">
      {/* Botón para abrir filtros en mobile */}
      <Button
        type="button"
        variant="outline"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-controls="filters-panel"
        className="mb-3 h-11 w-full justify-center gap-2 border-gray-300 bg-white text-gray-800 hover:bg-gray-50 md:hidden dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-800"
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
        {isOpen ? "Ocultar filtros" : "Mostrar filtros"}
        {activeFilters.length > 0 && (
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-600 px-1 text-xs font-bold text-white">
            {activeFilters.length}
          </span>
        )}
      </Button>

      {/* Filtros activos (chips) */}
      {hasAnyFilter && (
        <ul className="mb-3 flex flex-wrap gap-2 md:mb-4">
          {currentQuery && (
            <li>
              <button
                type="button"
                onClick={() => updateFilter("q", null)}
                aria-label={`Quitar búsqueda ${currentQuery}`}
                className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-1 pl-3 pr-2 text-xs font-medium text-brand-700 hover:bg-brand-100 dark:bg-brand-900/30 dark:text-brand-300 dark:hover:bg-brand-900/50"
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
                  className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-1 pl-3 pr-2 text-xs font-medium text-brand-700 hover:bg-brand-100 dark:bg-brand-900/30 dark:text-brand-300 dark:hover:bg-brand-900/50"
                >
                  {key === "talle" ? `Talle ${label}` : label}
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div
        id="filters-panel"
        className={`space-y-6 rounded-xl border border-gray-200 bg-white p-4 md:max-h-[calc(100vh-7rem)] md:overflow-y-auto md:rounded-none md:border-0 md:bg-transparent md:p-0 dark:border-gray-800 dark:bg-gray-900 md:dark:bg-transparent ${
          isOpen ? "block" : "hidden md:block"
        }`}
      >
        <RadioGroup
          title="Tipo de prenda"
          name="tipo"
          options={GARMENTS}
          current={currentGarment}
          onChange={(v) => updateFilter("tipo", v)}
        />

        <RadioGroup
          title="Estilo"
          name="genero"
          options={ESTILOS}
          current={currentGender}
          onChange={(v) => updateFilter("genero", v)}
        />

        {/* Filtro Sexo (se muestra si hay un estilo seleccionado) */}
        {currentGender && (
          <div>
            <h3 className="font-semibold text-gray-900 mb-3 dark:text-white">Sexo</h3>
            <div className="space-y-2">
              {SEXOS.map((s) => (
                <label key={s.value} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="sexo"
                    checked={searchParams.get("sexo") === s.value}
                    onChange={() => updateFilter("sexo", searchParams.get("sexo") === s.value ? null : s.value)}
                    className="h-4 w-4 text-brand-600 focus:ring-brand-500 dark:border-gray-600 dark:bg-gray-800"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{s.label}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Talle (solo S a XXL) */}
        <div>
          <h3 className="mb-2 text-sm font-semibold text-gray-900 dark:text-white">
            Talle
          </h3>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={currentSize === size}
                onClick={() =>
                  updateFilter("talle", currentSize === size ? null : size)
                }
                className={`h-11 w-12 rounded-lg border text-sm font-medium transition-colors md:h-8 md:w-10 md:rounded md:text-xs ${
                  currentSize === size
                    ? "border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-900/30 dark:text-brand-300"
                    : "border-gray-300 text-gray-600 hover:border-gray-400 dark:border-gray-700 dark:text-gray-400 dark:hover:border-gray-500"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Limpiar filtros */}
        {hasAnyFilter && (
          <Button
            type="button"
            variant="ghost"
            className="w-full text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
            onClick={clearFilters}
          >
            Limpiar filtros
          </Button>
        )}
      </div>
    </div>
  );
}