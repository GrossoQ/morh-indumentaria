// app/login/page.tsx
"use client";

import { signIn, getSession } from "next-auth/react";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered") === "true";
  const reset = searchParams.get("reset") === "true";
  const rawCallbackUrl = searchParams.get("callbackUrl") || "";
  const callbackUrl =
    rawCallbackUrl.startsWith("/") && !rawCallbackUrl.startsWith("//")
      ? rawCallbackUrl
      : "";
  
  const isDev = process.env.NODE_ENV === "development";

  const [email, setEmail] = useState(isDev ? "admin@ambosmedicos.com.ar" : "");
  const [password, setPassword] = useState(isDev ? "admin1234" : "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        setError("Credenciales inválidas");
      } else {
        // Verificar el rol para redirigir
        const session = await getSession();
        const role = (session?.user as any)?.role;

        if (callbackUrl) {
          router.push(callbackUrl);
        } else if (role && ["ADMIN", "SELLER", "READONLY"].includes(role)) {
          router.push("/admin");
        } else {
          router.push("/cuenta");
        }
        router.refresh();
      }
    } catch (err) {
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 dark:bg-gray-950">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-lg dark:bg-gray-900">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            Iniciar Sesión
          </h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Ingresá con tu cuenta
          </p>
        </div>

        {registered && (
          <div className="rounded-lg bg-green-50 p-3 text-center text-sm text-green-700 dark:bg-green-900/30 dark:text-green-400">
            ¡Cuenta creada! Ahora podés iniciar sesión.
          </div>
        )}

        {reset && (
          <div className="rounded-lg bg-green-50 p-3 text-center text-sm text-green-700 dark:bg-green-900/30 dark:text-green-400">
            ¡Contraseña actualizada! Ahora podés iniciar sesión.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input mt-1"
                required
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Contraseña
                </label>
                <Link
                  href="/recuperar-contrasena"
                  className="text-xs text-brand-600 hover:underline dark:text-brand-400"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input mt-1"
                required
              />
            </div>
          </div>
          {error && (
            <p className="text-sm text-red-500 text-center">{error}</p>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Ingresando..." : "Entrar"}
          </Button>
        </form>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          ¿No tenés cuenta?{" "}
          <Link
            href={
              callbackUrl
                ? `/registro?callbackUrl=${encodeURIComponent(callbackUrl)}`
                : "/registro"
            }
            className="text-brand-600 hover:underline dark:text-brand-400"
          >
            Registrate
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}