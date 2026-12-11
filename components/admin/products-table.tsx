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
  salePct: number | null; // <-- NUEVO
  status: string;
  variants: { stock: number }[];
};

 export function ProductsTable({ initialProducts }: { initialProducts: Product[] }) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("ALL");
  
  // Estados para la oferta rápida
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

  // Actualizar oferta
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
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar producto por nombre..."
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

      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between rounded-lg bg-red-50 p-4 border border-red-200 dark:bg-red-950/30 dark:border-red-900">
          <p className="text-sm font-medium text-red-800 dark:text-red-400">
            {selectedIds.length} producto(s) seleccionado(s)
          </p>
          <Button 
            variant="primary" 
            onClick={handleDeleteSelected} 
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {isDeleting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Trash2 className="h-4 w-4 mr-2" />}
            Eliminar Seleccionados
          </Button>
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden dark:border-gray-800 dark:bg-gray-900">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300">
            <tr>
              <th className="px-6 py-4 w-12"></th>
              <th className="px-6 py-4 font-medium">Producto</th>
              <th className="px-6 py-4 font-medium">Tipo</th>
              <th className="px-6 py-4 font-medium">Precio Base</th>
              <th className="px-6 py-4 font-medium">Oferta</th>
              <th className="px-6 py-4 font-medium">Stock</th>
              <th className="px-6 py-4 font-medium">Estado</th>
              <th className="px-6 py-4 font-medium text-right">Acciones</th>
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
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(product.id)}
                        className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                      />
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">{product.name}</td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{product.garmentType}</td>
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">{formatPrice(product.basePrice)}</td>
                    <td className="px-6 py-4">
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
                            product.salePct 
                              ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" 
                              : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                          }`}
                        >
                          <Percent className="h-3 w-3" />
                          {product.salePct && product.salePct > 0 ? product.salePct : "Sin oferta"}
                        </button>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-900 dark:text-gray-100">{totalStock} uds.</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        product.status === "ACTIVE" 
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
                          : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                      }`}>
                        {product.status === "ACTIVE" ? "Activo" : "Oculto"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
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
  );
}