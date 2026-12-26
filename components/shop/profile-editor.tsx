// components/shop/profile-editor.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Edit2, Save, X } from "lucide-react";

export function ProfileEditor({ user }: { user: { name: string | null; email: string; phone: string | null } }) {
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
          <label className="text-xs text-gray-500 dark:text-gray-400">Nombre</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input mt-1 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="text-xs text-gray-500 dark:text-gray-400">Teléfono</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="input mt-1 py-1.5 text-sm"
          />
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={handleSave} disabled={saving}>
            <Save className="h-4 w-4 mr-1" />
            {saving ? "Guardando..." : "Guardar"}
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            onClick={() => setEditing(false)}
            className="dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <X className="h-4 w-4 mr-1" />
            Cancelar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-gray-600 dark:text-gray-400">
        <strong>Nombre:</strong> {user.name || "Sin nombre"}
      </p>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        <strong>Email:</strong> {user.email}
      </p>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        <strong>Teléfono:</strong> {user.phone || "No registrado"}
      </p>
      <Button
        size="sm"
        variant="outline"
        onClick={() => setEditing(true)}
        className="mt-2 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
      >
        <Edit2 className="h-4 w-4 mr-1" />
        Editar datos
      </Button>
    </div>
  );
}