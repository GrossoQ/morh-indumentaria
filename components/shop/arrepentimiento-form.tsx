// components/shop/arrepentimiento-form.tsx
"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

const labelClass =
  "mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark";
const inputClass =
  "w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-body text-body-md text-mimo-on-surface placeholder:text-mimo-on-surface-variant focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark dark:placeholder:text-mimo-on-surface-variant-dark";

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
      <div className="py-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="mb-2 font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Solicitud recibida
        </h2>
        <p className="font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
          Procesaremos tu solicitud de arrepentimiento y nos pondremos en
          contacto a la brevedad para coordinar la devolución.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="orderNumber" className={labelClass}>
          Número de pedido
        </label>
        <input
          id="orderNumber"
          type="text"
          name="orderNumber"
          required
          placeholder="Ej: AMB-1796320659082"
          className={`${inputClass} font-mono`}
        />
      </div>

      <div>
        <label htmlFor="email" className={labelClass}>
          Email con el que hiciste la compra
        </label>
        <input
          id="email"
          type="email"
          name="email"
          required
          placeholder="tu@email.com"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="reason" className={labelClass}>
          Motivo (opcional)
        </label>
        <textarea
          id="reason"
          name="reason"
          rows={3}
          placeholder="Contanos brevemente por qué querés arrepentirte de la compra"
          className={`${inputClass} min-h-[96px] resize-y`}
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-mimo-md bg-mimo-error-container p-3 font-body text-body-sm text-mimo-on-error-container dark:bg-mimo-error-container-dark dark:text-mimo-on-error-container-dark"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mimo-btn-primary h-12 w-full text-base disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Procesando...
          </>
        ) : (
          "Solicitar arrepentimiento"
        )}
      </button>
    </form>
  );
}