// app/admin/promociones/page.tsx
"use client";

import { useState, useEffect } from "react";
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

  useEffect(() => {
    fetch("/api/admin/coupons")
      .then(res => res.json())
      .then(data => {
        if (data.ok) setCoupons(data.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.toUpperCase(),
          type,
          // Si es porcentaje, Number(value). Si es monto fijo, Number(value) * 100 (o no, según cómo estés manejando los precios).
          value: type === "PERCENT" ? Number(value) || 0 : Number(value) || 0, // <-- Ajustado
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
      setCode("");
      window.location.reload(); 
    } catch (error: any) {
      alert(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Seguro que querés eliminar este cupón?")) return;
    try {
      const res = await fetch(`/api/admin/coupons?id=${id}`, { method: "DELETE" });
      if (res.ok) window.location.reload();
      else alert("Error al eliminar");
    } catch (e) {
      alert("Error de conexión");
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Promociones y Cupones</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Nuevo Cupón
        </Button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden dark:border-gray-800 dark:bg-gray-900">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300">
            <tr>
              <th className="px-6 py-4 font-medium">Código</th>
              <th className="px-6 py-4 font-medium">Tipo</th>
              <th className="px-6 py-4 font-medium">Valor</th>
              <th className="px-6 py-4 font-medium">Vencimiento</th>
              <th className="px-6 py-4 font-medium">Usos</th>
              <th className="px-6 py-4 font-medium">Estado</th>
              <th className="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {coupons.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                  No hay cupones creados.
                </td>
              </tr>
            ) : (
              coupons.map((coupon) => (
                <tr key={coupon.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-brand-700 bg-brand-50 px-2 py-1 rounded dark:bg-brand-900/30 dark:text-brand-400">
                      <Tag className="h-3 w-3" /> {coupon.code}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                    {coupon.type === "PERCENT" ? "Porcentaje" : "Monto Fijo"}
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">
                    {coupon.type === "PERCENT" ? `${coupon.value}%` : formatPrice(Number(coupon.value))}
                  </td>
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                    {coupon.expiresAt ? formatDate(coupon.expiresAt) : "Sin vencimiento"}
                  </td>
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                    {coupon.usedCount} / {coupon.maxUses || "∞"}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      coupon.active 
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
                        : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                    }`}>
                      {coupon.active ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleDelete(coupon.id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300">
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg dark:bg-gray-900 dark:border dark:border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Nuevo Cupón</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300">
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Código</label>
                <input type="text" value={code} onChange={e => setCode(e.target.value)} className="input mt-1" placeholder="EJ: VERANO2026" required />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Tipo de Descuento</label>
                <select value={type} onChange={e => setType(e.target.value)} className="input mt-1">
                  <option value="PERCENT">Porcentaje (%)</option>
                  <option value="FIXED">Monto Fijo ($)</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Valor</label>
                <input 
                  type="number" 
                  value={value} 
                  onChange={e => setValue(e.target.value)} // <-- Guardar el string
                  className="input mt-1" 
                  placeholder={type === "PERCENT" ? "Ej: 10 (para 10%)" : "Ej: 1500 (para $1.500)"}
                  required 
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Fecha de Vencimiento (opcional)</label>
                <input 
                  type="date" 
                  value={expiresAt} 
                  onChange={e => setExpiresAt(e.target.value)} 
                  className="input mt-1" 
                  min={new Date().toISOString().split("T")[0]} 
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Usos máximos (opcional)</label>
                <input type="number" value={maxUses} onChange={e => setMaxUses(e.target.value)} className="input mt-1" placeholder="Dejar vacío para ilimitado" />
              </div>
              
              <div className="pt-2 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:bg-transparent">
                  Cancelar
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Creando..." : "Crear Cupón"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}