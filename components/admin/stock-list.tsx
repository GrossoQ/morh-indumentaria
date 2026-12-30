// components/admin/stock-list.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Package, Search, Shirt, Layers, Stethoscope } from "lucide-react";

type Product = {
  id: string;
  name: string;
  garmentType: string;
  variants: { stock: number; contextura: string }[];
};

const GARMENT: Record<string, { label: string; icon: typeof Shirt }> = {
  JACKET: { label: "Chaqueta", icon: Shirt },
  PANTS: { label: "Pantalón", icon: Layers },
  CAP: { label: "Cofia", icon: Stethoscope },
};

export function StockList({ products }: { products: Product[] }) {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("ALL");

  const filtered = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === "ALL" || p.garmentType === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-5">
      {/* Buscador + filtro */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
            aria-hidden="true"
          />
          <input
            type="text"
            placeholder="Buscar producto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest py-2.5 pl-10 pr-4 font-body text-body-sm text-mimo-on-surface focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-4 py-2.5 font-body text-body-sm text-mimo-on-surface focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
        >
          <option value="ALL">Todos los tipos</option>
          <option value="JACKET">Chaquetas</option>
          <option value="PANTS">Pantalones</option>
          <option value="CAP">Cofias</option>
        </select>
      </div>

      {/* Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.length === 0 ? (
          <div className="col-span-full rounded-mimo-lg border border-dashed border-mimo-outline-variant p-10 text-center font-body text-body-sm text-mimo-on-surface-variant dark:border-mimo-outline-variant-dark dark:text-mimo-on-surface-variant-dark">
            No se encontraron productos con esos filtros.
          </div>
        ) : (
          filtered.map((product) => {
            const stockHombre = product.variants
              .filter((v) => v.contextura === "HOMBRE")
              .reduce((acc, v) => acc + v.stock, 0);
            const stockMujer = product.variants
              .filter(
                (v) => v.contextura === "MUJER" || v.contextura === "UNISEX"
              )
              .reduce((acc, v) => acc + v.stock, 0);
            const total = stockHombre + stockMujer;
            const g = GARMENT[product.garmentType];
            const GarmentIcon = g?.icon ?? Package;

            const tone = (n: number) =>
              n === 0
                ? "text-mimo-error dark:text-mimo-error-dark"
                : n < 10
                  ? "text-mimo-tertiary dark:text-mimo-tertiary-dark"
                  : "text-mimo-secondary dark:text-mimo-secondary-dark";

            return (
              <Link
                key={product.id}
                href={`/admin/stock/${product.id}`}
                className="group flex flex-col gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo transition-colors hover:border-mimo-primary dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:hover:border-mimo-primary-dark"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="line-clamp-2 font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      {product.name}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      <GarmentIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      {g?.label ?? product.garmentType}
                    </p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mimo-surface-container-low text-mimo-on-surface-variant dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-variant-dark">
                    <Package className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 font-body text-label-sm">
                    <span className="flex items-center gap-1.5 text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      <span className="h-2 w-2 rounded-full bg-mimo-lilac-accent" />
                      Mujer
                    </span>
                    <span className={`font-bold tabular-nums ${tone(stockMujer)}`}>
                      {stockMujer} uds
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 font-body text-label-sm">
                    <span className="flex items-center gap-1.5 text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      <span className="h-2 w-2 rounded-full bg-mimo-primary" />
                      Hombre
                    </span>
                    <span className={`font-bold tabular-nums ${tone(stockHombre)}`}>
                      {stockHombre} uds
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-mimo-outline-variant pt-3 dark:border-mimo-outline-variant-dark">
                  <span className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                    Total:{" "}
                    <span className="font-bold tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      {total} uds
                    </span>
                  </span>
                  <span className="font-label text-label-sm text-mimo-primary group-hover:underline dark:text-mimo-primary-dark">
                    Ver matriz →
                  </span>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}