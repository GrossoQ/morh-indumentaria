// components/admin/products-table.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/utils";
import { Edit, Trash2, Loader2, Search, Percent } from "lucide-react";
import { Button } from "@/components/ui/button";

type Product = {
  id: string;
  name: string;
  garmentType: string;
  basePrice: number;
  salePct: number | null;
  status: string;
  variants: { stock: number }[];
};

export function ProductsTable({ initialProducts }: { initialProducts: Product[] }) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("ALL");
  
  const [offerEditing, setOfferEditing] = useState<string | null>(null);
  const [offerValue, setOfferValue] = useState("");
  const [updatingOffer, setUpdatingOffer] = useState<string | null>(null);

  const filteredProducts = initialProducts.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "ALL" || product.garmentType === filterType;
    return matchesSearch && matchesType;
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`¿Seguro que querés eliminar ${selectedIds.length} productos?`)) return;

    setIsDeleting(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds }),
      });

      if (res.ok) {
        setSelectedIds([]);
        router.refresh();
      } else {
        alert("Error al eliminar los productos");
      }
    } catch (e) {
      alert("Error de conexión");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSaveOffer = async (productId: string) => {
    setUpdatingOffer(productId);
    try {
      const res = await fetch(`/api/admin/products/${productId}/sale`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ salePct: offerValue && Number(offerValue) > 0 ? Number(offerValue) : null }),
      });

      if (res.ok) {
        setOfferEditing(null);
        setOfferValue("");
        router.refresh();
      } else {
        alert("Error al actualizar la oferta");
      }
    } catch (e) {
      alert("Error de conexión");
    } finally {
      setUpdatingOffer(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Barra de búsqueda y filtros */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar producto..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-4 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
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

      {/* Barra de acciones masivas */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between gap-2 rounded-lg bg-red-50 p-3 sm:p-4 border border-red-200 dark:bg-red-950/30 dark:border-red-900">
          <p className="text-sm font-medium text-red-800 dark:text-red-400">
            {selectedIds.length} seleccionado(s)
          </p>
          <Button 
            variant="primary" 
            onClick={handleDeleteSelected} 
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700 text-white shrink-0"
            size="sm"
          >
            {isDeleting ? <Loader2 className="h-4 w-4 animate-spin sm:mr-2" /> : <Trash2 className="h-4 w-4 sm:mr-2" />}
            <span className="hidden sm:inline">Eliminar Seleccionados</span>
          </Button>
        </div>
      )}

      {/* ===== Mobile: cards ===== */}
      <ul className="space-y-3 md:hidden">
        {filteredProducts.length === 0 ? (
          <li className="rounded-xl border border-gray-200 bg-white p-6 text-center text-gray-500 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
            No se encontraron productos.
          </li>
        ) : (
          filteredProducts.map((product) => {
            const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0);
            const isSelected = selectedIds.includes(product.id);
            const isEditingOffer = offerEditing === product.id;

            return (
              <li
                key={product.id}
                className={`rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 ${
                  isSelected ? "ring-2 ring-brand-500" : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(product.id)}
                    className="mt-1 h-4 w-4 shrink-0 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {product.garmentType} · Stock: {totalStock} uds.
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-bold ${
                        product.status === "ACTIVE" 
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
                          : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                      }`}>
                        {product.status === "ACTIVE" ? "Activo" : "Oculto"}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                        {formatPrice(product.basePrice)}
                      </span>
                      {isEditingOffer ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={offerValue}
                            onChange={(e) => setOfferValue(e.target.value)}
                            placeholder="%"
                            className="w-14 rounded border border-brand-500 bg-white px-2 py-1 text-sm dark:bg-gray-800 dark:text-white"
                            autoFocus
                          />
                          <button
                            onClick={() => handleSaveOffer(product.id)}
                            disabled={updatingOffer === product.id}
                            className="text-green-600 hover:text-green-700"
                          >
                            {updatingOffer === product.id ? <Loader2 className="h-4 w-4 animate-spin" /> : "✓"}
                          </button>
                          <button
                            onClick={() => { setOfferEditing(null); setOfferValue(""); }}
                            className="text-red-500 hover:text-red-700"
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setOfferEditing(product.id);
                            setOfferValue(product.salePct?.toString() || "");
                          }}
                          className={`flex items-center gap-1 rounded px-2 py-1 text-xs font-bold ${
                            product.salePct && product.salePct > 0
                              ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" 
                              : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                          }`}
                        >
                          <Percent className="h-3 w-3" />
                          {product.salePct && product.salePct > 0 ? `${product.salePct}` : "Sin oferta"}
                        </button>
                      )}
                    </div>

                    <div className="mt-3 flex justify-end border-t border-gray-100 pt-3 dark:border-gray-800">
                      <Link 
                        href={`/admin/productos/${product.id}`} 
                        className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
                      >
                        <Edit className="h-4 w-4" /> Editar
                      </Link>
                    </div>
                  </div>
                </div>
              </li>
            );
          })
        )}
      </ul>

      {/* ===== Desktop: tabla ===== */}
      <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:block dark:border-gray-800 dark:bg-gray-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300">
              <tr>
                <th className="px-4 py-4 w-12 lg:px-6"></th>
                <th className="px-4 py-4 font-medium lg:px-6">Producto</th>
                <th className="px-4 py-4 font-medium lg:px-6">Tipo</th>
                <th className="px-4 py-4 font-medium lg:px-6">Precio</th>
                <th className="px-4 py-4 font-medium lg:px-6">Oferta</th>
                <th className="px-4 py-4 font-medium lg:px-6">Stock</th>
                <th className="px-4 py-4 font-medium lg:px-6">Estado</th>
                <th className="px-4 py-4 font-medium text-right lg:px-6">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                    No se encontraron productos.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0);
                  const isSelected = selectedIds.includes(product.id);
                  const isEditingOffer = offerEditing === product.id;

                  return (
                    <tr key={product.id} className={`hover:bg-gray-50 dark:hover:bg-gray-800/50 ${isSelected ? "bg-brand-50/50 dark:bg-brand-900/20" : ""}`}>
                      <td className="px-4 py-4 lg:px-6">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(product.id)}
                          className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                        />
                      </td>
                      <td className="px-4 py-4 font-medium text-gray-900 lg:px-6 dark:text-gray-100">{product.name}</td>
                      <td className="px-4 py-4 text-gray-500 lg:px-6 dark:text-gray-400">{product.garmentType}</td>
                      <td className="px-4 py-4 font-medium text-gray-900 lg:px-6 dark:text-gray-100">{formatPrice(product.basePrice)}</td>
                      <td className="px-4 py-4 lg:px-6">
                        {isEditingOffer ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              value={offerValue}
                              onChange={(e) => setOfferValue(e.target.value)}
                              placeholder="%"
                              className="w-16 rounded border border-brand-500 bg-white px-2 py-1 text-sm dark:bg-gray-800 dark:text-white"
                              autoFocus
                            />
                            <button
                              onClick={() => handleSaveOffer(product.id)}
                              disabled={updatingOffer === product.id}
                              className="text-green-600 hover:text-green-700"
                            >
                              {updatingOffer === product.id ? <Loader2 className="h-4 w-4 animate-spin" /> : "✓"}
                            </button>
                            <button
                              onClick={() => { setOfferEditing(null); setOfferValue(""); }}
                              className="text-red-500 hover:text-red-700"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setOfferEditing(product.id);
                              setOfferValue(product.salePct?.toString() || "");
                            }}
                            className={`flex items-center gap-1 rounded px-2 py-1 text-xs font-bold ${
                              product.salePct && product.salePct > 0
                                ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" 
                                : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                            }`}
                          >
                            <Percent className="h-3 w-3" />
                            {product.salePct && product.salePct > 0 ? `${product.salePct}` : "Sin oferta"}
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-4 text-gray-900 lg:px-6 dark:text-gray-100">{totalStock} uds.</td>
                      <td className="px-4 py-4 lg:px-6">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                          product.status === "ACTIVE" 
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
                            : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                        }`}>
                          {product.status === "ACTIVE" ? "Activo" : "Oculto"}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right lg:px-6">
                        <Link href={`/admin/productos/${product.id}`} className="text-brand-600 font-medium hover:underline flex items-center justify-end gap-1 dark:text-brand-400">
                          <Edit className="h-4 w-4" /> Editar
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}