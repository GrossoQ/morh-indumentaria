// app/(auth)/recuperar-contrasena/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, CheckCircle2, KeyRound, ArrowRight, ArrowLeft } from "lucide-react";

const labelClass =
  "mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark";
const inputClass =
  "w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-body text-body-md text-mimo-on-surface placeholder:text-mimo-on-surface-variant focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark dark:placeholder:text-mimo-on-surface-variant-dark";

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
    <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-lowest shadow-mimo md:grid-cols-12 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
      {/* Columna izquierda (desktop): mensaje + imagen */}
      <div className="hidden flex-col justify-between gap-6 bg-mimo-lilac-container p-8 text-mimo-on-lilac-container md:col-span-5 md:flex dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark">
        <div className="flex flex-col gap-3">
          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-mimo-surface-container-lowest px-3 py-1 font-body text-label-sm text-mimo-on-lilac-container dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-lilac-container-dark">
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            Recuperá tu acceso
          </span>
          <h2 className="text-balance font-headline text-headline-md">
            Te ayudamos a volver a tu cuenta en un minuto
          </h2>
          <p className="text-pretty font-body text-body-sm">
            Ingresá el correo con el que te registraste y te mandamos un enlace
            seguro para crear una contraseña nueva.
          </p>
        </div>

        <div className="aspect-[4/3] overflow-hidden rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark">
          <img
            src="https://res.cloudinary.com/oxgxqylb/image/upload/f_auto,q_auto,w_800/Gemini_Generated_Image.jpg"
            alt="Ambo MORH Indumentaria"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Columna derecha */}
      <section className="flex flex-col justify-center gap-5 p-6 sm:gap-6 sm:p-8 lg:col-span-7 lg:p-10 md:col-span-7">
        <div className="flex flex-col items-center gap-1.5 text-center md:items-start md:text-left">
          <span className="inline-flex items-center gap-1 rounded-full bg-mimo-lilac-container px-3 py-1 font-body text-label-sm text-mimo-on-lilac-container md:hidden dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark">
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            Recuperá tu acceso
          </span>
          <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
            Recuperar contraseña
          </h1>
          <p className="text-pretty font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Escribí tu correo electrónico y revisá tu bandeja de entrada o correo
            no deseado.
          </p>
        </div>

        {sentMessage ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-mimo-lg bg-mimo-secondary-container p-4 text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-headline text-title-md">¡Enlace enviado!</p>
                <p className="mt-1 text-pretty font-body text-body-sm">
                  {sentMessage}
                </p>
              </div>
            </div>
            <p className="text-center font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              Revisá también tu carpeta de spam o correo no deseado.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className={labelClass}>
                Correo electrónico registrado
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
                  aria-hidden="true"
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${inputClass} pl-10`}
                  placeholder="tu@email.com"
                  required
                />
              </div>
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
              {loading ? "Enviando..." : "Enviar enlace"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        )}

        <div className="flex flex-col gap-3 border-t border-mimo-outline-variant pt-4 dark:border-mimo-outline-variant-dark">
          <Link
            href="/login"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-6 font-label text-label-lg text-mimo-on-surface transition-colors duration-150 hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver a iniciar sesión
          </Link>

          <p className="text-center font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            ¿Necesitás ayuda? Escribinos por WhatsApp.
          </p>
        </div>
      </section>
    </div>
  );
}