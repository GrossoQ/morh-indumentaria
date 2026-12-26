// app/(shop)/cuenta/direcciones/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus, Trash2, Loader2, Edit, ArrowLeft } from "lucide-react";


type Address = {
  id: string;
  label: string | null;
  fullName: string;
  phone: string;
  street: string;
  number: string;
  apartment: string | null;
  city: string;
  province: string;
  postalCode: string;
  isDefault: boolean;
};

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchAddresses = async () => {
    const res = await fetch("/api/cuenta/direcciones");
    const data = await res.json();
    if (data.ok) setAddresses(data.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleEdit = (addr: Address) => {
    setEditingId(addr.id);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      label: formData.get("label") as string,
      fullName: formData.get("fullName") as string,
      phone: formData.get("phone") as string,
      street: formData.get("street") as string,
      number: formData.get("number") as string,
      apartment: formData.get("apartment") as string,
      city: formData.get("city") as string,
      province: formData.get("province") as string,
      postalCode: formData.get("postalCode") as string,
    };

    const method = editingId ? "PATCH" : "POST";
    const body = editingId ? { ...data, id: editingId } : data;

    await fetch("/api/cuenta/direcciones", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setShowForm(false);
    setEditingId(null);
    setSaving(false);
    fetchAddresses();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar esta dirección?")) return;
    await fetch(`/api/cuenta/direcciones?id=${id}`, { method: "DELETE" });
    fetchAddresses();
  };

  const editingAddress = editingId ? addresses.find((a) => a.id === editingId) : null;

  return (
    <div className="container-page py-8 sm:py-12 max-w-4xl">
      <Link
        href="/cuenta"
        className="inline-flex items-center text-sm text-gray-500 hover:text-brand-600 mb-4 dark:text-gray-400 dark:hover:text-brand-400"
      >
        <ArrowLeft className="mr-1 h-4 w-4" /> Volver a mi cuenta
      </Link>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
          Mis Direcciones
        </h1>
        <Button onClick={() => { setShowForm(!showForm); setEditingId(null); }}>
          <Plus className="mr-2 h-4 w-4" /> Nueva dirección
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-4 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="font-bold text-gray-900 dark:text-white">
            {editingId ? "Editar Dirección" : "Nueva Dirección"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Etiqueta (ej: Casa)</label>
              <input type="text" name="label" defaultValue={editingAddress?.label || ""} className="input mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Nombre completo</label>
              <input type="text" name="fullName" defaultValue={editingAddress?.fullName || ""} required className="input mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Teléfono</label>
              <input type="tel" name="phone" defaultValue={editingAddress?.phone || ""} required className="input mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Código Postal</label>
              <input type="text" name="postalCode" defaultValue={editingAddress?.postalCode || ""} required className="input mt-1" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Calle</label>
              <input type="text" name="street" defaultValue={editingAddress?.street || ""} required className="input mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Número</label>
              <input type="text" name="number" defaultValue={editingAddress?.number || ""} required className="input mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Departamento (opcional)</label>
              <input type="text" name="apartment" defaultValue={editingAddress?.apartment || ""} className="input mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Ciudad</label>
              <input type="text" name="city" defaultValue={editingAddress?.city || ""} required className="input mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Provincia</label>
              <input type="text" name="province" defaultValue={editingAddress?.province || ""} required className="input mt-1" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => { setShowForm(false); setEditingId(null); }}
              className="dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando..." : editingId ? "Guardar cambios" : "Guardar dirección"}
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
        </div>
      ) : addresses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-12 text-center dark:border-gray-700">
          <p className="text-gray-500 dark:text-gray-400">
            No tenés direcciones guardadas.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {addresses.map((addr) => {
            // Ocultar la dirección que estamos editando
            if (editingId === addr.id) return null;
            
            return (
              <div key={addr.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white">
                      {addr.label || "Dirección"} {addr.isDefault && <span className="text-xs text-brand-600">(Predeterminada)</span>}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {addr.street} {addr.number}{addr.apartment ? `, ${addr.apartment}` : ""}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {addr.city}, {addr.province} — CP {addr.postalCode}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                      {addr.fullName} · {addr.phone}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(addr)}
                      className="text-brand-600 hover:text-brand-700 dark:text-brand-400"
                    >
                      <Edit className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(addr.id)}
                      className="text-red-500 hover:text-red-700 dark:text-red-400"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}