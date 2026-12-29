// components/shop/sort-select.tsx
"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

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

  const onChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "relevancia") params.delete("orden");
    else params.set("orden", value);
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <div className="flex items-center gap-3">
      <label
        htmlFor="sort-select"
        className="whitespace-nowrap font-label text-label-lg text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
      >
        Ordenar por
      </label>
      <select
        id="sort-select"
        value={current}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-4 py-2 font-body text-body-sm text-mimo-on-surface focus:outline-none focus:ring-2 focus:ring-mimo-primary dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
      >
        {ORDER_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}