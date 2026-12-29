// app/(shop)/cuenta/direcciones/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Loader2, Edit } from "lucide-react";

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

const inputClass =
  "w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-body text-body-md text-mimo-on-surface placeholder:text-mimo-on-surface-variant focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark dark:placeholder:text-mimo-on-surface-variant-dark";

const labelClass =
  "mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark";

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

  const editingAddress = editingId
    ? addresses.find((a) => a.id === editingId)
    : null;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-headline text-headline-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Mis direcciones
        </h2>
        <button
          type="button"
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
          }}
          className="mimo-btn-primary h-11 px-5 text-sm"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nueva dirección
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
        >
          <h3 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
            {editingId ? "Editar dirección" : "Nueva dirección"}
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Etiqueta (ej: Casa)</label>
              <input
                type="text"
                name="label"
                defaultValue={editingAddress?.label || ""}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Nombre completo</label>
              <input
                type="text"
                name="fullName"
                defaultValue={editingAddress?.fullName || ""}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Teléfono</label>
              <input
                type="tel"
                name="phone"
                defaultValue={editingAddress?.phone || ""}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Código Postal</label>
              <input
                type="text"
                name="postalCode"
                defaultValue={editingAddress?.postalCode || ""}
                required
                className={`${inputClass} font-mono`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Calle</label>
              <input
                type="text"
                name="street"
                defaultValue={editingAddress?.street || ""}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Número</label>
              <input
                type="text"
                name="number"
                defaultValue={editingAddress?.number || ""}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Departamento (opcional)</label>
              <input
                type="text"
                name="apartment"
                defaultValue={editingAddress?.apartment || ""}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Ciudad</label>
              <input
                type="text"
                name="city"
                defaultValue={editingAddress?.city || ""}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Provincia</label>
              <input
                type="text"
                name="province"
                defaultValue={editingAddress?.province || ""}
                required
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="inline-flex h-11 items-center justify-center rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-5 font-label text-label-lg text-mimo-on-surface hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="mimo-btn-primary h-11 px-5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Guardando..."
                : editingId
                  ? "Guardar cambios"
                  : "Guardar dirección"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-mimo-primary dark:text-mimo-primary-dark" />
        </div>
      ) : addresses.length === 0 ? (
        <div className="rounded-mimo-lg border border-dashed border-mimo-outline-variant p-12 text-center dark:border-mimo-outline-variant-dark">
          <p className="font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            No tenés direcciones guardadas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {addresses.map((addr) => {
            if (editingId === addr.id) return null;

            return (
              <article
                key={addr.id}
                className="flex flex-col gap-2 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                        {addr.label || "Dirección"}
                      </h3>
                      {addr.isDefault && (
                        <span className="rounded-full bg-mimo-secondary-container px-2.5 py-1 font-body text-label-sm text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark">
                          Principal
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      {addr.street} {addr.number}
                      {addr.apartment ? `, ${addr.apartment}` : ""}
                    </p>
                    <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      {addr.city}, {addr.province} — CP {addr.postalCode}
                    </p>
                    <p className="mt-1 font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      {addr.fullName} · {addr.phone}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => handleEdit(addr)}
                      aria-label="Editar dirección"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-mimo-primary hover:bg-mimo-surface-container-low dark:text-mimo-primary-dark dark:hover:bg-mimo-surface-container-low-dark"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(addr.id)}
                      aria-label="Eliminar dirección"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-mimo-error hover:bg-mimo-error-container dark:text-mimo-error-dark dark:hover:bg-mimo-error-container-dark"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}