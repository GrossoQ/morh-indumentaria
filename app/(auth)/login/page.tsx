// app/(auth)/login/page.tsx
"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Mail, Lock, ArrowRight, Sparkles, Eye, EyeOff } from "lucide-react";

const labelClass =
  "mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark";
const inputClass =
  "w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-body text-body-md text-mimo-on-surface placeholder:text-mimo-on-surface-variant focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark dark:placeholder:text-mimo-on-surface-variant-dark";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallbackUrl = searchParams.get("callbackUrl") || "";
  const callbackUrl =
    rawCallbackUrl.startsWith("/") && !rawCallbackUrl.startsWith("//")
      ? rawCallbackUrl
      : "/";
  const registered = searchParams.get("registered") === "true";
  const verified = searchParams.get("verified") === "true";
  const reset = searchParams.get("reset") === "true";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const registerHref = callbackUrl
    ? `/registro?callbackUrl=${encodeURIComponent(callbackUrl)}`
    : "/registro";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      redirect: false,
    });

    if (res?.error) {
      setError(
        res.error === "EMAIL_NOT_VERIFIED"
          ? "Confirmá tu email antes de iniciar sesión. Revisá tu casilla (y spam)."
          : "Email o contraseña incorrectos."
      );
      setLoading(false);
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  };

  return (
    <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-lowest shadow-mimo md:grid-cols-12 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
      {/* Columna izquierda (desktop): mensaje + imagen */}
      <div className="hidden flex-col justify-between gap-6 bg-mimo-primary-container p-8 text-mimo-on-primary-container md:col-span-5 md:flex dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
        <div className="flex flex-col gap-3">
          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-mimo-surface-container-lowest px-3 py-1 font-body text-label-sm text-mimo-on-primary-container dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-primary-container-dark">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Bienvenida de vuelta
          </span>
          <h2 className="text-balance font-headline text-headline-md">
            Tus guardias, tus bordados y tus envíos en un solo lugar
          </h2>
          <p className="text-pretty font-body text-body-sm">
            Accedé rápido a tu talle habitual, seguí tus paquetes y repetí tus
            ambos favoritos.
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

      {/* Columna derecha: formulario */}
      <section className="flex flex-col justify-center gap-5 p-6 sm:gap-6 sm:p-8 lg:col-span-7 lg:p-10 md:col-span-7">
        {/* Header mobile (badge + título) */}
        <div className="flex flex-col items-center gap-1.5 text-center md:items-start md:text-left">
          <span className="inline-flex items-center gap-1 rounded-full bg-mimo-primary-container px-3 py-1 font-body text-label-sm text-mimo-on-primary-container md:hidden dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Bienvenida de vuelta
          </span>
          <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
            Iniciar sesión
          </h1>
          <p className="text-pretty font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Ingresá con tu correo electrónico y contraseña de MORH Indumentaria.
          </p>
        </div>

        {/* Banners de estado */}
        {registered && (
          <div className="rounded-mimo-md bg-mimo-secondary-container p-3 font-body text-body-sm text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark">
            ¡Cuenta creada! Revisá tu email para confirmarla antes de iniciar sesión.
          </div>
        )}
        {verified && (
          <div className="rounded-mimo-md bg-mimo-secondary-container p-3 font-body text-body-sm text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark">
            ¡Email confirmado! Ya podés iniciar sesión.
          </div>
        )}
        {reset && (
          <div className="rounded-mimo-md bg-mimo-secondary-container p-3 font-body text-body-sm text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark">
            Contraseña actualizada. Iniciá sesión con la nueva.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${inputClass} pl-10`}
                placeholder="tu@email.com"
                required
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="password" className="font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                Contraseña
              </label>
              <Link
                href="/recuperar-contrasena"
                className="font-body text-label-sm text-mimo-primary hover:underline dark:text-mimo-primary-dark"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
                aria-hidden="true"
              />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass} pl-10 pr-10`}
                placeholder="Tu contraseña"
                required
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
            {loading ? "Ingresando..." : "Ingresar"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        {/* Google (TODO: implementar provider OAuth) */}
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-mimo-outline-variant dark:bg-mimo-outline-variant-dark" />
          <span className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            o continuá con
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
          ¿Todavía no tenés cuenta?{" "}
          <Link
            href={registerHref}
            className="font-label text-mimo-primary hover:underline dark:text-mimo-primary-dark"
          >
            Creala acá
          </Link>
        </p>
      </section>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto h-64 w-full max-w-md animate-pulse rounded-mimo-xl bg-mimo-surface-container-low dark:bg-mimo-surface-container-low-dark" />
      }
    >
      <LoginForm />
    </Suspense>
  );
}