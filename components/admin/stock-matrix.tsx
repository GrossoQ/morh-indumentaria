// components/admin/stock-matrix.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";

type Variant = {
  id: string;
  sku: string;
  size: string;
  color: string;
  stock: number;
  contextura: string; // <-- NUEVO
};

const SIZES = ["S", "M", "L", "XL", "XXL"];

export function StockMatrix({ 
  productId, 
  productName, 
  variants 
}: { 
  productId: string; 
  productName: string;
  variants: Variant[];
}) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [editedStocks, setEditedStocks] = useState<Record<string, string>>({});

  // Agrupamos por contextura + color
  const rows = Array.from(
    new Map(
      variants.map((v) => [`${v.contextura}-${v.color}`, { contextura: v.contextura, color: v.color }])
    ).values()
  );

  const handleStockChange = (variantId: string, value: string) => {
    setEditedStocks((prev) => ({ ...prev, [variantId]: value }));
  };

  const handleSave = async (variantId: string) => {
    const newStockString = editedStocks[variantId];
    if (newStockString === undefined) return;
    
    const newStock = Number(newStockString) || 0;

    setLoadingId(variantId);
    try {
      const res = await fetch("/api/admin/stock", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId,
          newStock,
          reason: "Ajuste desde matriz de stock",
        }),
      });

      if (!res.ok) throw new Error("Error al guardar");

      setEditedStocks((prev) => {
        const next = { ...prev };
        delete next[variantId];
        return next;
      });

      router.refresh();
    } catch (error) {
      alert("Error al actualizar el stock");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden dark:border-gray-800 dark:bg-gray-900">
      <div className="border-b border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-800 dark:bg-gray-800/50">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">{productName}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Editá el stock directamente en la grilla y hacé clic en el tilde para guardar.</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300">
            <tr>
              <th className="px-6 py-3 font-medium">Sexo</th>
              <th className="px-6 py-3 font-medium">Color</th>
              {SIZES.map((size) => (
                <th key={size} className="px-4 py-3 font-medium text-center">{size}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {rows.map((row) => (
              <tr key={`${row.contextura}-${row.color}`} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                <td className="px-6 py-4">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                    row.contextura === "HOMBRE"
                      ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                      : "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400"
                  }`}>
                    {row.contextura === "HOMBRE" ? "Hombre" : "Mujer"}
                  </span>
                </td>
                <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">
                  {row.color}
                </td>
                {SIZES.map((size) => {
                  const variant = variants.find(
                    (v) => v.color === row.color && v.size === size && v.contextura === row.contextura
                  );
                  
                  if (!variant) {
                    return <td key={size} className="px-4 py-4 text-center text-gray-300 dark:text-gray-600">-</td>;
                  }

                  const isEditing = editedStocks[variant.id] !== undefined;
                  const displayValue = isEditing ? editedStocks[variant.id] : variant.stock.toString();

                  return (
                    <td key={size} className="px-4 py-2 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <input
                          type="number"
                          value={displayValue}
                          onChange={(e) => handleStockChange(variant.id, e.target.value)}
                          className={`w-16 rounded border px-2 py-1 text-center focus:outline-none focus:ring-2 focus:ring-brand-500/20 ${
                            isEditing 
                              ? "border-brand-500 bg-brand-50 dark:bg-brand-900/30 dark:text-white dark:border-brand-400" 
                              : "border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                          }`}
                        />
                        {isEditing && (
                          <button
                            onClick={() => handleSave(variant.id)}
                            disabled={loadingId === variant.id}
                            className="text-green-600 hover:text-green-700 disabled:opacity-50 dark:text-green-400 dark:hover:text-green-300"
                          >
                            {loadingId === variant.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Check className="h-4 w-4" />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}