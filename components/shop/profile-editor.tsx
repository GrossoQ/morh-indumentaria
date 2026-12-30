// components/shop/profile-editor.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit2, Save, X } from "lucide-react";

const labelClass =
  "mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark";
const inputClass =
  "w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-body text-body-md text-mimo-on-surface placeholder:text-mimo-on-surface-variant focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark dark:placeholder:text-mimo-on-surface-variant-dark";

export function ProfileEditor({
  user,
}: {
  user: { name: string | null; email: string; phone: string | null };
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await fetch("/api/cuenta/perfil", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone }),
    });
    setSaving(false);
    setEditing(false);
    router.refresh();
  };

  if (editing) {
    return (
      <div className="space-y-3">
        <div>
          <label htmlFor="profile-name" className={labelClass}>
            Nombre
          </label>
          <input
            id="profile-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="profile-phone" className={labelClass}>
            Teléfono
          </label>
          <input
            id="profile-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={`${inputClass} font-mono tabular-nums`}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="mimo-btn-primary h-10 px-4 text-sm disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? "Guardando..." : "Guardar"}
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-4 font-label text-label-sm text-mimo-on-surface hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
        <strong className="text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Nombre:
        </strong>{" "}
        {user.name || "Sin nombre"}
      </p>
      <p className="font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
        <strong className="text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Email:
        </strong>{" "}
        {user.email}
      </p>
      <p className="font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
        <strong className="text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Teléfono:
        </strong>{" "}
        {user.phone || "No registrado"}
      </p>
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="mt-2 inline-flex h-10 items-center justify-center gap-2 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-4 font-label text-label-sm text-mimo-on-surface hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
      >
        <Edit2 className="h-4 w-4" aria-hidden="true" />
        Editar datos
      </button>
    </div>
  );
}