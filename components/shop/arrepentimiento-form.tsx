// components/shop/arrepentimiento-form.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2 } from "lucide-react";

export function ArrepentimientoForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const data = {
      orderNumber: formData.get("orderNumber") as string,
      email: formData.get("email") as string,
      reason: formData.get("reason") as string,
    };

    try {
      const res = await fetch("/api/arrepentimiento", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Error al procesar la solicitud");
      }

      setSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-8">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          Solicitud recibida
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Procesaremos tu solicitud de arrepentimiento y nos pondremos en contacto 
          a la brevedad para coordinar la devolución.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Número de pedido
        </label>
        <input
          type="text"
          name="orderNumber"
          required
          placeholder="Ej: AMB-1796320659082"
          className="input mt-1"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Email con el que hiciste la compra
        </label>
        <input
          type="email"
          name="email"
          required
          placeholder="tu@email.com"
          className="input mt-1"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Motivo (opcional)
        </label>
        <textarea
          name="reason"
          rows={3}
          placeholder="Contanos brevemente por qué querés arrepentirte de la compra"
          className="input mt-1"
        />
      </div>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Procesando...
          </>
        ) : (
          "Solicitar arrepentimiento"
        )}
      </Button>
    </form>
  );
}