// components/shop/filters.tsx
"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
const GENDERS = [
  { label: "Mujer", value: "MUJER" },
  { label: "Hombre", value: "HOMBRE" },
  { label: "Unisex", value: "UNISEX" },
];
const GARMENTS = [
  { label: "Chaquetas", value: "JACKET" },
  { label: "Pantalones", value: "PANTS" },
  { label: "Cofias", value: "CAP" },
];
const FABRICS = ["Antifluido", "Spandex", "Arciel", "Algodón"];

export function Filters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter("q", searchQuery.trim() || null);
  };

  const currentGender = searchParams.get("genero");
  const currentSize = searchParams.get("talle");
  const currentFabric = searchParams.get("tela");
  const currentGarment = searchParams.get("tipo");

  return (
    <div className="w-full md:w-64 flex-shrink-0">
      {/* Buscador en Móvil */}
      <form onSubmit={handleSearch} className="relative mb-6 md:hidden">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar..."
          className="w-full rounded-full border border-gray-300 bg-gray-50 py-2 pl-9 pr-4 text-sm focus:border-brand-500 focus:bg-white focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        />
      </form>

      {/* Botón para abrir filtros en móvil */}
      <Button
        variant="outline"
        className="w-full md:hidden mb-4 dark:border-gray-700 dark:text-gray-300"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? "Ocultar filtros" : "Mostrar filtros"}
      </Button>

      <div className={`space-y-8 ${isOpen ? "block" : "hidden md:block"}`}>
        
        {/* Filtro Tipo de Prenda */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3 dark:text-white">Tipo de Prenda</h3>
          <div className="space-y-2">
            {GARMENTS.map((g) => (
              <label key={g.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="tipo"
                  checked={currentGarment === g.value}
                  onChange={() => updateFilter("tipo", currentGarment === g.value ? null : g.value)}
                  className="h-4 w-4 text-brand-600 focus:ring-brand-500 dark:border-gray-600 dark:bg-gray-800"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">{g.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Filtro Género */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3 dark:text-white">Género</h3>
          <div className="space-y-2">
            {GENDERS.map((g) => (
              <label key={g.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="genero"
                  checked={currentGender === g.value}
                  onChange={() => updateFilter("genero", currentGender === g.value ? null : g.value)}
                  className="h-4 w-4 text-brand-600 focus:ring-brand-500 dark:border-gray-600 dark:bg-gray-800"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">{g.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Filtro Talle */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3 dark:text-white">Talle</h3>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((size) => (
              <button
                key={size}
                onClick={() => updateFilter("talle", currentSize === size ? null : size)}
                className={`h-8 w-10 rounded border text-xs font-medium transition-colors ${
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

        {/* Filtro Tela */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3 dark:text-white">Tela</h3>
          <div className="space-y-2">
            {FABRICS.map((fabric) => (
              <label key={fabric} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="tela"
                  checked={currentFabric === fabric}
                  onChange={() => updateFilter("tela", currentFabric === fabric ? null : fabric)}
                  className="h-4 w-4 text-brand-600 focus:ring-brand-500 dark:border-gray-600 dark:bg-gray-800"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">{fabric}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Limpiar filtros */}
        <Button
          variant="ghost"
          className="w-full text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
          onClick={() => {
            setSearchQuery("");
            router.push(pathname);
          }}
        >
          Limpiar filtros
        </Button>
      </div>
    </div>
  );
}