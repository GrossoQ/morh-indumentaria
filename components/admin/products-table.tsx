// components/admin/products-table.tsx
"use client";

import { useState, useMemo } from "react";
import { CustomSelect } from "@/components/ui/custom-select";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/utils";
import { Edit, Trash2, Loader2, Search, Percent } from "lucide-react";

type Product = {
  id: string;
  name: string;
  garmentType: string;
  basePrice: number;
  salePct: number | null;
  status: string;
  variants: { stock: number }[];
};

type SortOption =
  | "name"
  | "price_desc"
  | "price_asc"
  | "stock_desc"
  | "stock_asc"
  | "offer_first"
  | "status_first";

const inputBase =
  "rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-3.5 py-2 font-body text-body-sm text-mimo-on-surface focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark";

export function ProductsTable({
  initialProducts,
}: {
  initialProducts: Product[];
}) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [filterType, setFilterType] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterOffer, setFilterOffer] = useState("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("name");

  const [offerEditing, setOfferEditing] = useState<string | null>(null);
  const [offerValue, setOfferValue] = useState("");
  const [updatingOffer, setUpdatingOffer] = useState<string | null>(null);

  const filteredAndSorted = useMemo(() => {
    const result = initialProducts.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesType =
        filterType === "ALL" || product.garmentType === filterType;
      const matchesStatus =
        filterStatus === "ALL" || product.status === filterStatus;
      const hasOffer = product.salePct && product.salePct > 0;
      const matchesOffer =
        filterOffer === "ALL" ||
        (filterOffer === "WITH" && hasOffer) ||
        (filterOffer === "WITHOUT" && !hasOffer);
      return matchesSearch && matchesType && matchesStatus && matchesOffer;
    });

    result.sort((a, b) => {
      const stockA = a.variants.reduce((acc, v) => acc + v.stock, 0);
      const stockB = b.variants.reduce((acc, v) => acc + v.stock, 0);

      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "price_desc":
          return b.basePrice - a.basePrice;
        case "price_asc":
          return a.basePrice - b.basePrice;
        case "stock_desc":
          return stockB - stockA;
        case "stock_asc":
          return stockA - stockB;
        case "offer_first": {
          const offerA = a.salePct && a.salePct > 0 ? 1 : 0;
          const offerB = b.salePct && b.salePct > 0 ? 1 : 0;
          return offerB - offerA;
        }
        case "status_first": {
          const statusA = a.status === "ACTIVE" ? 0 : 1;
          const statusB = b.status === "ACTIVE" ? 0 : 1;
          return statusA - statusB;
        }
        default:
          return 0;
      }
    });

    return result;
  }, [initialProducts, searchTerm, filterType, filterStatus, filterOffer, sortBy]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`¿Seguro que querés eliminar ${selectedIds.length} productos?`))
      return;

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
    } catch {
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
        body: JSON.stringify({
          salePct:
            offerValue && Number(offerValue) > 0 ? Number(offerValue) : null,
        }),
      });

      if (res.ok) {
        setOfferEditing(null);
        setOfferValue("");
        router.refresh();
      } else {
        alert("Error al actualizar la oferta");
      }
    } catch {
      alert("Error de conexión");
    } finally {
      setUpdatingOffer(null);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilterType("ALL");
    setFilterStatus("ALL");
    setFilterOffer("ALL");
    setSortBy("name");
  };

  const hasActiveFilters =
    searchTerm ||
    filterType !== "ALL" ||
    filterStatus !== "ALL" ||
    filterOffer !== "ALL";

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
            aria-hidden="true"
          />
          <input
            type="text"
            placeholder="Buscar producto..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest py-2.5 pl-10 pr-4 font-body text-body-sm text-mimo-on-surface focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <CustomSelect
            value={filterType}
            onChange={setFilterType}
            options={[
              { value: "ALL", label: "Todos los tipos" },
              { value: "JACKET", label: "Chaquetas" },
              { value: "PANTS", label: "Pantalones" },
              { value: "CAP", label: "Cofias" },
            ]}
            ariaLabel="Filtrar por tipo"
            className="min-w-[155px]"
          />

          <CustomSelect
            value={filterStatus}
            onChange={setFilterStatus}
            options={[
              { value: "ALL", label: "Todos los estados" },
              { value: "ACTIVE", label: "Activos" },
              { value: "HIDDEN", label: "Ocultos" },
            ]}
            ariaLabel="Filtrar por estado"
            className="min-w-[165px]"
          />

          <CustomSelect
            value={filterOffer}
            onChange={setFilterOffer}
            options={[
              { value: "ALL", label: "Todas las ofertas" },
              { value: "WITH", label: "Con oferta" },
              { value: "WITHOUT", label: "Sin oferta" },
            ]}
            ariaLabel="Filtrar por oferta"
            className="min-w-[160px]"
          />

          <CustomSelect
            value={sortBy}
            onChange={(v) => setSortBy(v as SortOption)}
            options={[
              { value: "name", label: "Nombre (A-Z)" },
              { value: "price_desc", label: "Precio (mayor a menor)" },
              { value: "price_asc", label: "Precio (menor a mayor)" },
              { value: "stock_desc", label: "Stock (mayor a menor)" },
              { value: "stock_asc", label: "Stock (menor a mayor)" },
              { value: "offer_first", label: "Oferta primero" },
              { value: "status_first", label: "Activos primero" },
            ]}
            ariaLabel="Ordenar productos"
            className="min-w-[185px]"
            align="right"
          />

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-full border border-mimo-error/40 px-3.5 py-2 font-label text-label-sm text-mimo-error hover:bg-mimo-error-container dark:border-mimo-error-dark/40 dark:text-mimo-error-dark dark:hover:bg-mimo-error-container-dark"
            >
              Limpiar filtros
            </button>
          )}
        </div>

        <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
          {filteredAndSorted.length} de {initialProducts.length} productos
        </p>
      </div>

      {/* Acciones masivas */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between gap-2 rounded-mimo-lg border border-mimo-error/30 bg-mimo-error-container p-3 dark:border-mimo-error-dark/30 dark:bg-mimo-error-container-dark">
          <p className="font-body text-body-sm text-mimo-on-error-container dark:text-mimo-on-error-container-dark">
            {selectedIds.length} seleccionado(s)
          </p>
          <button
            type="button"
            onClick={handleDeleteSelected}
            disabled={isDeleting}
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-mimo-error px-4 font-label text-label-sm text-mimo-on-error hover:opacity-90 disabled:opacity-50 dark:bg-mimo-error-dark dark:text-mimo-on-error-dark"
          >
            {isDeleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">Eliminar seleccionados</span>
          </button>
        </div>
      )}

      {/* ===== Mobile: cards ===== */}
      <ul className="space-y-3 md:hidden">
        {filteredAndSorted.length === 0 ? (
          <li className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-6 text-center font-body text-body-sm text-mimo-on-surface-variant dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-variant-dark">
            No se encontraron productos con esos filtros.
          </li>
        ) : (
          filteredAndSorted.map((product) => {
            const totalStock = product.variants.reduce(
              (acc, v) => acc + v.stock,
              0
            );
            const isSelected = selectedIds.includes(product.id);
            const isEditingOffer = offerEditing === product.id;

            return (
              <li
                key={product.id}
                className={`rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark ${
                  isSelected ? "ring-2 ring-mimo-primary" : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(product.id)}
                    className="mt-1 h-4 w-4 shrink-0 rounded accent-[#24657E]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-headline text-body-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                          {product.name}
                        </p>
                        <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                          {product.garmentType} · Stock: {totalStock} uds.
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 font-body text-label-sm ${
                          product.status === "ACTIVE"
                            ? "bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark"
                            : "bg-mimo-surface-container text-mimo-on-surface-variant dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-variant-dark"
                        }`}
                      >
                        {product.status === "ACTIVE" ? "Activo" : "Oculto"}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="font-headline text-title-md tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
                        {formatPrice(product.basePrice)}
                      </span>
                      {isEditingOffer ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={offerValue}
                            onChange={(e) => setOfferValue(e.target.value)}
                            placeholder="%"
                            className="w-14 rounded-full border border-mimo-primary bg-mimo-surface-container-lowest px-2 py-1 font-mono text-mono-sm text-mimo-on-surface dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
                            autoFocus
                          />
                          <button
                            onClick={() => handleSaveOffer(product.id)}
                            disabled={updatingOffer === product.id}
                            className="font-label text-label-sm text-mimo-secondary dark:text-mimo-secondary-dark"
                          >
                            {updatingOffer === product.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              "✓"
                            )}
                          </button>
                          <button
                            onClick={() => {
                              setOfferEditing(null);
                              setOfferValue("");
                            }}
                            className="font-label text-label-sm text-mimo-error dark:text-mimo-error-dark"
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
                          className={`flex items-center gap-1 rounded-full px-2.5 py-1 font-body text-label-sm ${
                            product.salePct && product.salePct > 0
                              ? "bg-mimo-tertiary-container text-mimo-on-tertiary-container dark:bg-mimo-tertiary-container-dark dark:text-mimo-on-tertiary-container-dark"
                              : "bg-mimo-surface-container text-mimo-on-surface-variant dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-variant-dark"
                          }`}
                        >
                          <Percent className="h-3 w-3" />
                          {product.salePct && product.salePct > 0
                            ? `${product.salePct}%`
                            : "Sin oferta"}
                        </button>
                      )}
                    </div>

                    <div className="mt-3 flex justify-end border-t border-mimo-outline-variant pt-3 dark:border-mimo-outline-variant-dark">
                      <Link
                        href={`/admin/productos/${product.id}`}
                        className="inline-flex items-center gap-1 font-label text-label-sm text-mimo-primary hover:underline dark:text-mimo-primary-dark"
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
      <div className="hidden overflow-hidden rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest shadow-mimo md:block dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
              <tr>
                <th className="w-12 px-4 py-3.5 lg:px-6"></th>
                <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                  Producto
                </th>
                <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                  Tipo
                </th>
                <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                  Precio
                </th>
                <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                  Oferta
                </th>
                <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                  Stock
                </th>
                <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                  Estado
                </th>
                <th className="px-4 py-3.5 text-right font-label text-label-lg lg:px-6">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mimo-outline-variant dark:divide-mimo-outline-variant-dark">
              {filteredAndSorted.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-10 text-center font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
                  >
                    No se encontraron productos con esos filtros.
                  </td>
                </tr>
              ) : (
                filteredAndSorted.map((product) => {
                  const totalStock = product.variants.reduce(
                    (acc, v) => acc + v.stock,
                    0
                  );
                  const isSelected = selectedIds.includes(product.id);
                  const isEditingOffer = offerEditing === product.id;

                  return (
                    <tr
                      key={product.id}
                      className={`hover:bg-mimo-surface-container-low dark:hover:bg-mimo-surface-container-low-dark ${
                        isSelected
                          ? "bg-mimo-primary-container/40 dark:bg-mimo-primary-container-dark/40"
                          : ""
                      }`}
                    >
                      <td className="px-4 py-3.5 lg:px-6">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(product.id)}
                          className="h-4 w-4 rounded accent-[#24657E]"
                        />
                      </td>
                      <td className="px-4 py-3.5 font-headline text-body-md text-mimo-on-surface lg:px-6 dark:text-mimo-on-surface-dark">
                        {product.name}
                      </td>
                      <td className="px-4 py-3.5 font-body text-body-sm text-mimo-on-surface-variant lg:px-6 dark:text-mimo-on-surface-variant-dark">
                        {product.garmentType}
                      </td>
                      <td className="px-4 py-3.5 font-body text-body-md tabular-nums text-mimo-on-surface lg:px-6 dark:text-mimo-on-surface-dark">
                        {formatPrice(product.basePrice)}
                      </td>
                      <td className="px-4 py-3.5 lg:px-6">
                        {isEditingOffer ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              value={offerValue}
                              onChange={(e) => setOfferValue(e.target.value)}
                              placeholder="%"
                              className="w-16 rounded-full border border-mimo-primary bg-mimo-surface-container-lowest px-2 py-1 font-mono text-mono-sm text-mimo-on-surface dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
                              autoFocus
                            />
                            <button
                              onClick={() => handleSaveOffer(product.id)}
                              disabled={updatingOffer === product.id}
                              className="font-label text-label-sm text-mimo-secondary dark:text-mimo-secondary-dark"
                            >
                              {updatingOffer === product.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                "✓"
                              )}
                            </button>
                            <button
                              onClick={() => {
                                setOfferEditing(null);
                                setOfferValue("");
                              }}
                              className="font-label text-label-sm text-mimo-error dark:text-mimo-error-dark"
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
                            className={`flex items-center gap-1 rounded-full px-2.5 py-1 font-body text-label-sm ${
                              product.salePct && product.salePct > 0
                                ? "bg-mimo-tertiary-container text-mimo-on-tertiary-container dark:bg-mimo-tertiary-container-dark dark:text-mimo-on-tertiary-container-dark"
                                : "bg-mimo-surface-container text-mimo-on-surface-variant dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-variant-dark"
                            }`}
                          >
                            <Percent className="h-3 w-3" />
                            {product.salePct && product.salePct > 0
                              ? `${product.salePct}%`
                              : "Sin oferta"}
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-mono-sm tabular-nums text-mimo-on-surface lg:px-6 dark:text-mimo-on-surface-dark">
                        {totalStock}
                      </td>
                      <td className="px-4 py-3.5 lg:px-6">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 font-body text-label-sm ${
                            product.status === "ACTIVE"
                              ? "bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark"
                              : "bg-mimo-surface-container text-mimo-on-surface-variant dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-variant-dark"
                          }`}
                        >
                          {product.status === "ACTIVE" ? "Activo" : "Oculto"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right lg:px-6">
                        <Link
                          href={`/admin/productos/${product.id}`}
                          className="inline-flex items-center justify-end gap-1 font-label text-label-sm text-mimo-primary hover:underline dark:text-mimo-primary-dark"
                        >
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