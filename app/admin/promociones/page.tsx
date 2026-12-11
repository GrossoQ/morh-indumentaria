// app/admin/promociones/page.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { formatPrice, formatDate } from "@/lib/utils";
import { Tag, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type Coupon = {
  id: string;
  code: string;
  type: string;
  value: string;
  expiresAt: string | null;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
};

function getStatus(c: Coupon) {
  const expired = c.expiresAt ? new Date(c.expiresAt) < new Date() : false;
  if (expired) {
    return {
      label: "Vencido",
      style: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
    };
  }
  if (c.active) {
    return {
      label: "Activo",
      style: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    };
  }
  return {
    label: "Inactivo",
    style: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };
}

function CouponCode({ code }: { code: string }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded bg-brand-50 px-2 py-1 font-mono font-bold text-brand-700 dark:bg-brand-900/30 dark:text-brand-400">
      <Tag className="h-3 w-3 shrink-0" /> {code}
    </span>
  );
}

function StatusBadge({ coupon }: { coupon: Coupon }) {
  const { label, style } = getStatus(coupon);
  return (
    <span
      className={`whitespace-nowrap rounded-full px-2 py-1 text-xs font-bold ${style}`}
    >
      {label}
    </span>
  );
}

export default function AdminPromotionsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [code, setCode] = useState("");
  const [type, setType] = useState("PERCENT");
  const [value, setValue] = useState("10");
  const [minSubtotal, setMinSubtotal] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const loadCoupons = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/coupons");
      const data = await res.json();
      if (data.ok) setCoupons(data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  // Escape para cerrar + bloquear scroll del fondo
  useEffect(() => {
    if (!isModalOpen) return;
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setIsModalOpen(false);
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isModalOpen]);

  const resetForm = () => {
    setCode("");
    setType("PERCENT");
    setValue("10");
    setMinSubtotal("");
    setMaxUses("");
    setExpiresAt("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          type,
          value: Number(value) || 0,
          minSubtotal: minSubtotal ? Math.round(Number(minSubtotal)) : null,
          maxUses: maxUses ? Number(maxUses) : null,
          expiresAt: expiresAt || null,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Error al crear cupón");
      }

      setIsModalOpen(false);
      resetForm();
      await loadCoupons();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Seguro que querés eliminar este cupón?")) return;
    try {
      const res = await fetch(`/api/admin/coupons?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) await loadCoupons();
      else alert("Error al eliminar");
    } catch (e) {
      alert("Error de conexión");
    }
  };

  const formatValue = (c: Coupon) =>
    c.type === "PERCENT" ? `${c.value}%` : formatPrice(Number(c.value));

  const DeleteButton = ({ id }: { id: string }) => (
    <button
      onClick={() => handleDelete(id)}
      aria-label="Eliminar cupón"
      className="flex h-10 w-10 items-center justify-center rounded-lg text-red-500 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/30 dark:hover:text-red-300"
    >
      <Trash2 className="h-5 w-5" />
    </button>
  );

  return (
    <div className="relative space-y-4 sm:space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl lg:text-3xl dark:text-white">
          Promociones y cupones
        </h1>
        <Button onClick={() => setIsModalOpen(true)} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" /> Nuevo cupón
        </Button>
      </div>

      {loading ? (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-10 text-center text-gray-500 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
          Cargando...
        </div>
      ) : coupons.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-10 text-center text-gray-500 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
          No hay cupones creados.
        </div>
      ) : (
        <>
          {/* ===== Mobile: cards ===== */}
          <ul className="space-y-3 md:hidden">
            {coupons.map((coupon) => (
              <li
                key={coupon.id}
                className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <CouponCode code={coupon.code} />
                  <StatusBadge coupon={coupon} />
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <div>
                    <dt className="text-xs text-gray-500 dark:text-gray-400">Descuento</dt>
                    <dd className="font-semibold text-gray-900 dark:text-gray-100">
                      {formatValue(coupon)}{" "}
                      <span className="text-xs font-normal text-gray-500 dark:text-gray-400">
                        ({coupon.type === "PERCENT" ? "porcentaje" : "monto fijo"})
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500 dark:text-gray-400">Usos</dt>
                    <dd className="text-gray-900 dark:text-gray-100">
                      {coupon.usedCount} / {coupon.maxUses || "∞"}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs text-gray-500 dark:text-gray-400">Vencimiento</dt>
                    <dd className="text-gray-900 dark:text-gray-100">
                      {coupon.expiresAt ? formatDate(coupon.expiresAt) : "Sin vencimiento"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-3 flex justify-end border-t border-gray-100 pt-2 dark:border-gray-800">
                  <DeleteButton id={coupon.id} />
                </div>
              </li>
            ))}
          </ul>

          {/* ===== Desktop: tabla ===== */}
          <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:block dark:border-gray-800 dark:bg-gray-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300">
                  <tr>
                    <th className="px-4 py-4 font-medium lg:px-6">Código</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Tipo</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Valor</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Vencimiento</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Usos</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Estado</th>
                    <th className="px-4 py-4 text-right font-medium lg:px-6">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {coupons.map((coupon) => (
                    <tr key={coupon.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-4 py-4 lg:px-6">
                        <CouponCode code={coupon.code} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-gray-600 lg:px-6 dark:text-gray-400">
                        {coupon.type === "PERCENT" ? "Porcentaje" : "Monto fijo"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-medium text-gray-900 lg:px-6 dark:text-gray-100">
                        {formatValue(coupon)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-gray-500 lg:px-6 dark:text-gray-400">
                        {coupon.expiresAt ? formatDate(coupon.expiresAt) : "Sin vencimiento"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-gray-500 lg:px-6 dark:text-gray-400">
                        {coupon.usedCount} / {coupon.maxUses || "∞"}
                      </td>
                      <td className="px-4 py-4 lg:px-6">
                        <StatusBadge coupon={coupon} />
                      </td>
                      <td className="px-4 py-4 lg:px-6">
                        <div className="flex justify-end">
                          <DeleteButton id={coupon.id} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ===== Modal: bottom sheet en mobile, centrado en desktop ===== */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="coupon-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-4 shadow-lg sm:max-w-md sm:rounded-xl sm:p-6 dark:border dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="coupon-modal-title"
                className="text-lg font-bold text-gray-900 sm:text-xl dark:text-white"
              >
                Nuevo cupón
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                aria-label="Cerrar"
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Código
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="input mt-1"
                  placeholder="EJ: VERANO2026"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Tipo de descuento
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="input mt-1"
                  >
                    <option value="PERCENT">Porcentaje (%)</option>
                    <option value="FIXED">Monto fijo ($)</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Valor
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="input mt-1"
                    placeholder={type === "PERCENT" ? "Ej: 10" : "Ej: 1500"}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Compra mínima (opcional)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={minSubtotal}
                  onChange={(e) => setMinSubtotal(e.target.value)}
                  className="input mt-1"
                  placeholder="Ej: 20000"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Vencimiento (opcional)
                  </label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="input mt-1"
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Usos máximos (opcional)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={maxUses}
                    onChange={(e) => setMaxUses(e.target.value)}
                    className="input mt-1"
                    placeholder="Vacío = ilimitado"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                  {submitting ? "Creando..." : "Crear cupón"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}