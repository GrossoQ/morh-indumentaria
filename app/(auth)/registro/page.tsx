// app/(auth)/registro/page.tsx
"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { User as UserIcon, Mail, Lock, Phone, ArrowRight, Eye, EyeOff, Gift } from "lucide-react";

const labelClass =
  "mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark";
const inputClass =
  "w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-body text-body-md text-mimo-on-surface placeholder:text-mimo-on-surface-variant focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark dark:placeholder:text-mimo-on-surface-variant-dark";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallbackUrl = searchParams.get("callbackUrl") || "";
  const callbackUrl =
    rawCallbackUrl.startsWith("/") && !rawCallbackUrl.startsWith("//")
      ? rawCallbackUrl
      : "";
  const loginHref = callbackUrl
    ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
    : "/login";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, phone }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Error al registrarse");
      }

      router.push(
        callbackUrl
          ? `/login?registered=true&callbackUrl=${encodeURIComponent(callbackUrl)}`
          : "/login?registered=true"
      );
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-lowest shadow-mimo md:grid-cols-12 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
      {/* Columna izquierda (desktop): mensaje + imagen */}
      <div className="hidden flex-col justify-between gap-6 bg-mimo-secondary-container p-8 text-mimo-on-secondary-container md:col-span-5 md:flex dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark">
        <div className="flex flex-col gap-3">
          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-mimo-surface-container-lowest px-3 py-1 font-body text-label-sm text-mimo-on-secondary-container dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-secondary-container-dark">
            <Gift className="h-4 w-4" aria-hidden="true" />
            10% OFF en tu primer ambo
          </span>
          <h2 className="text-balance font-headline text-headline-md">
            Sumate a la comunidad MORH Indumentaria
          </h2>
          <p className="text-pretty font-body text-body-sm">
            Guardá tu talle habitual, tus direcciones y enterate cuando ingresan
            estampados nuevos.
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
          <span className="inline-flex items-center gap-1 rounded-full bg-mimo-secondary-container px-3 py-1 font-body text-label-sm text-mimo-on-secondary-container md:hidden dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark">
            <Gift className="h-3.5 w-3.5" aria-hidden="true" />
            10% OFF en tu primer ambo
          </span>
          <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
            Crear cuenta
          </h1>
          <p className="text-pretty font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Completá tus datos en segundos para empezar a comprar.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className={labelClass}>
              Nombre y apellido
            </label>
            <div className="relative">
              <UserIcon
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
                aria-hidden="true"
              />
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`${inputClass} pl-10`}
                placeholder="Ej: Dra. Sofía Martínez"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              Correo electrónico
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

          <div>
            <label htmlFor="phone" className={labelClass}>
              Teléfono (opcional)
            </label>
            <div className="relative">
              <Phone
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
                aria-hidden="true"
              />
              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`${inputClass} pl-10`}
                placeholder="11 2345-6789"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className={labelClass}>
              Creá una contraseña
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
                aria-hidden="true"
              />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass} pl-10 pr-10`}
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
            {loading ? "Creando cuenta..." : "Crear mi cuenta"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        {/* Google (TODO: implementar provider OAuth) */}
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-mimo-outline-variant dark:bg-mimo-outline-variant-dark" />
          <span className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            o registrate con
          </span>
          <div className="h-px flex-1 bg-mimo-outline-variant dark:bg-mimo-outline-variant-dark" />
        </div>
        <button
          type="button"
          disabled
          title="Próximamente"
          className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-6 font-label text-label-lg text-mimo-on-surface opacity-60 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
        >
          Continuar con Google
        </button>

        <p className="text-center font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
          ¿Ya tenés cuenta?{" "}
          <Link
            href={loginHref}
            className="font-label text-mimo-primary hover:underline dark:text-mimo-primary-dark"
          >
            Ingresá acá
          </Link>
        </p>
      </section>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto h-64 w-full max-w-md animate-pulse rounded-mimo-xl bg-mimo-surface-container-low dark:bg-mimo-surface-container-low-dark" />
      }
    >
      <RegisterForm />
    </Suspense>
  );
}