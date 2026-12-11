// components/admin/stock-list.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Package, Search } from "lucide-react";

type Product = {
  id: string;
  name: string;
  garmentType: string;
  variants: { stock: number; contextura: string }[]; // <-- Agregamos contextura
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
    <div className="space-y-6">
      {/* Buscador y Filtro */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar producto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        >
          <option value="ALL">Todos los tipos</option>
          <option value="JACKET">Chaquetas</option>
          <option value="PANTS">Pantalones</option>
        </select>
      </div>

      {/* Grilla de tarjetas */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.length === 0 ? (
          <div className="col-span-full rounded-xl border border-dashed border-gray-300 p-10 text-center text-gray-500 dark:border-gray-700 dark:text-gray-400">
            No se encontraron productos con esos filtros.
          </div>
        ) : (
          filtered.map((product) => {
            // Calculamos el stock por sexo
            const stockHombre = product.variants
              .filter((v) => v.contextura === "HOMBRE")
              .reduce((acc, v) => acc + v.stock, 0);
            const stockMujer = product.variants
              .filter((v) => v.contextura === "MUJER" || v.contextura === "UNISEX") // Asumimos que UNISEX cuenta para ambos, o lo dejamos como Mujer por defecto
              .reduce((acc, v) => acc + v.stock, 0);

            return (
              <Link
                key={product.id}
                href={`/admin/stock/${product.id}`}
                className="group rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:border-brand-300 hover:shadow-md dark:border-gray-800 dark:bg-gray-900 dark:hover:border-brand-700"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-gray-900 line-clamp-2 dark:text-white">
                      {product.name}
                    </h2>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {product.garmentType === "JACKET" && "👕 Chaqueta"}
                      {product.garmentType === "PANTS" && "👖 Pantalón"}
                      {product.garmentType === "CAP" && "🧢 Cofia"}
                    </p>
                  </div>
                  <div className="rounded-full bg-gray-50 p-2 shrink-0 dark:bg-gray-800">
                    <Package className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  </div>
                </div>

                {/* Desglose de stock */}
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                      <span className="h-2 w-2 rounded-full bg-pink-400" />
                      Mujer
                    </span>
                    <span className={`font-bold ${
                      stockMujer === 0
                        ? "text-red-500 dark:text-red-400"
                        : stockMujer < 10
                          ? "text-orange-500 dark:text-orange-400"
                          : "text-green-600 dark:text-green-400"
                    }`}>
                      {stockMujer} uds
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                      <span className="h-2 w-2 rounded-full bg-blue-400" />
                      Hombre
                    </span>
                    <span className={`font-bold ${
                      stockHombre === 0
                        ? "text-red-500 dark:text-red-400"
                        : stockHombre < 10
                          ? "text-orange-500 dark:text-orange-400"
                          : "text-green-600 dark:text-green-400"
                    }`}>
                      {stockHombre} uds
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Total: <span className="font-bold text-gray-900 dark:text-white">{stockHombre + stockMujer} uds</span>
                  </span>
                  <span className="text-xs font-medium text-brand-600 group-hover:underline dark:text-brand-400">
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