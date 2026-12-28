// app/(auth)/recuperar-contrasena/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function RecoverPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sentMessage, setSentMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/recuperar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "No pudimos procesar la solicitud");
      }

      setSentMessage(
        data.data?.message ||
          "Si el email está registrado, te enviamos un enlace para restablecer tu contraseña."
      );
    } catch (err: any) {
      setError(err.message || "Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 dark:bg-gray-950">
      <div className="w-full max-w-md space-y-6 rounded-2xl bg-white p-8 shadow-lg dark:bg-gray-900">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            Recuperar contraseña
          </h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Ingresá tu email y te enviaremos un enlace para crear una nueva contraseña.
          </p>
        </div>

        {sentMessage ? (
          <div className="space-y-4">
            <div className="rounded-lg bg-green-50 p-4 text-center text-sm text-green-700 dark:bg-green-900/30 dark:text-green-400">
              {sentMessage}
            </div>
            <p className="text-center text-xs text-gray-500 dark:text-gray-400">
              Revisá también tu carpeta de spam o correo no deseado.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input mt-1"
                required
              />
            </div>

            {error && (
              <p className="text-center text-sm text-red-500 dark:text-red-400">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Enviando..." : "Enviar enlace"}
            </Button>
          </form>
        )}

        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          <Link
            href="/login"
            className="text-brand-600 hover:underline dark:text-brand-400"
          >
            Volver a iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
