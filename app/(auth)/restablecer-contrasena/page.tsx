// app/(auth)/restablecer-contrasena/page.tsx
"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, AlertTriangle, ArrowLeft, Eye, EyeOff, CheckCircle2 } from "lucide-react";

const labelClass =
  "mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark";
const inputClass =
  "w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-body text-body-md text-mimo-on-surface placeholder:text-mimo-on-surface-variant focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark dark:placeholder:text-mimo-on-surface-variant-dark";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!token) {
    return (
      <div className="mx-auto w-full max-w-md space-y-5 rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-lowest p-6 text-center shadow-mimo sm:p-8 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-mimo-error-container text-mimo-on-error-container dark:bg-mimo-error-container-dark dark:text-mimo-on-error-container-dark">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-headline text-headline-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Enlace inválido
        </h1>
        <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
          Falta el token de recuperación. Solicitá un nuevo enlace para restablecer
          tu contraseña.
        </p>
        <Link
          href="/recuperar-contrasena"
          className="mimo-btn-primary h-11 w-full"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Recuperar contraseña
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/restablecer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No pudimos actualizar la contraseña");
      }

      router.push("/login?reset=true");
    } catch (err: any) {
      setError(err.message || "Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-6 rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-lowest p-6 shadow-mimo sm:p-8 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
      <div className="text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
          <Lock className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
          Nueva contraseña
        </h1>
        <p className="mt-1.5 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
          Elegí una nueva contraseña para tu cuenta.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="password" className={labelClass}>
            Nueva contraseña
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${inputClass} pr-10`}
              placeholder="Mínimo 6 caracteres"
              required
              minLength={6}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-mimo-on-surface-variant hover:text-mimo-on-surface dark:text-mimo-on-surface-variant-dark"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="confirmPassword" className={labelClass}>
            Confirmar contraseña
          </label>
          <input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputClass}
            placeholder="Repetí la contraseña"
            required
            minLength={6}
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
          {loading ? "Guardando..." : "Guardar contraseña"}
        </button>
      </form>

      <p className="text-center font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
        <Link
          href="/recuperar-contrasena"
          className="font-label text-mimo-primary hover:underline dark:text-mimo-primary-dark"
        >
          Solicitar otro enlace
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-md space-y-6 rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-lowest p-6 shadow-mimo sm:p-8 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <div className="mx-auto h-12 w-12 animate-pulse rounded-full bg-mimo-surface-container dark:bg-mimo-surface-container-dark" />
          <div className="mx-auto h-6 w-40 animate-pulse rounded-full bg-mimo-surface-container dark:bg-mimo-surface-container-dark" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}