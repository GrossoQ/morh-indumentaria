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
  contextura: string;
};

const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Único"];

export function StockMatrix({
  productId,
  productName,
  variants,
}: {
  productId: string;
  productName: string;
  variants: Variant[];
}) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [editedStocks, setEditedStocks] = useState<Record<string, string>>({});

  const rows = Array.from(
    new Map(
      variants.map((v) => [
        `${v.contextura}-${v.color}`,
        { contextura: v.contextura, color: v.color },
      ])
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
    } catch {
      alert("Error al actualizar el stock");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="overflow-hidden rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
      <div className="border-b border-mimo-outline-variant bg-mimo-surface-container-low px-6 py-4 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark">
        <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
          {productName}
        </h2>
        <p className="mt-1 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
          Editá el stock directamente en la grilla y hacé clic en el tilde para
          guardar.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-mimo-surface-container-low text-mimo-on-surface-variant dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-variant-dark">
            <tr>
              <th className="px-6 py-3 font-label text-label-sm">Sexo</th>
              <th className="px-6 py-3 font-label text-label-sm">Color</th>
              {SIZES.map((size) => (
                <th
                  key={size}
                  className="px-4 py-3 text-center font-label text-label-sm"
                >
                  {size}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-mimo-outline-variant dark:divide-mimo-outline-variant-dark">
            {rows.map((row) => (
              <tr
                key={`${row.contextura}-${row.color}`}
                className="hover:bg-mimo-surface-container-low/50 dark:hover:bg-mimo-surface-container-low-dark/50"
              >
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 font-body text-label-sm ${
                      row.contextura === "HOMBRE"
                        ? "bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark"
                        : "bg-mimo-lilac-container text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark"
                    }`}
                  >
                    {row.contextura === "HOMBRE" ? "Hombre" : "Mujer"}
                  </span>
                </td>
                <td className="px-6 py-4 font-headline text-body-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  {row.color}
                </td>
                {SIZES.map((size) => {
                  const variant = variants.find(
                    (v) =>
                      v.color === row.color &&
                      v.size === size &&
                      v.contextura === row.contextura
                  );

                  if (!variant) {
                    return (
                      <td
                        key={size}
                        className="px-4 py-4 text-center font-body text-body-sm text-mimo-on-surface-variant/50 dark:text-mimo-on-surface-variant-dark/50"
                      >
                        -
                      </td>
                    );
                  }

                  const isEditing = editedStocks[variant.id] !== undefined;
                  const displayValue = isEditing
                    ? editedStocks[variant.id]
                    : variant.stock.toString();

                  return (
                    <td key={size} className="px-4 py-2 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <input
                          type="number"
                          value={displayValue}
                          onChange={(e) =>
                            handleStockChange(variant.id, e.target.value)
                          }
                          className={`w-16 rounded-full border px-2 py-1 text-center font-mono text-mono-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 ${
                            isEditing
                              ? "border-mimo-primary bg-mimo-primary-container/40 text-mimo-on-surface dark:border-mimo-primary-dark dark:bg-mimo-primary-container-dark/40 dark:text-mimo-on-surface-dark"
                              : "border-mimo-outline-variant bg-mimo-surface-container-lowest text-mimo-on-surface dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
                          }`}
                        />
                        {isEditing && (
                          <button
                            onClick={() => handleSave(variant.id)}
                            disabled={loadingId === variant.id}
                            className="text-mimo-secondary hover:opacity-80 disabled:opacity-50 dark:text-mimo-secondary-dark"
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