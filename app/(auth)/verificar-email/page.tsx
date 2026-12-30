// app/(auth)/verificar-email/page.tsx
"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error"
  );
  const [message, setMessage] = useState(
    token ? "" : "Falta el enlace de verificación."
  );

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    fetch("/api/auth/verificar-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (res.ok) {
          setStatus("success");
        } else {
          setStatus("error");
          setMessage(data.error || "El enlace es inválido o venció.");
        }
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("error");
        setMessage("Error de conexión. Intentá de nuevo.");
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div className="w-full max-w-md space-y-5 rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-lowest p-8 text-center shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
      {status === "loading" && (
        <>
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-mimo-primary dark:text-mimo-primary-dark" />
          <h1 className="font-headline text-headline-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
            Confirmando tu email...
          </h1>
        </>
      )}

      {status === "success" && (
        <>
          <CheckCircle2 className="mx-auto h-12 w-12 text-mimo-secondary dark:text-mimo-secondary-dark" />
          <h1 className="font-headline text-headline-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
            ¡Email confirmado!
          </h1>
          <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Tu cuenta ya está activa. Ahora podés iniciar sesión.
          </p>
          <Link href="/login?verified=true" className="mimo-btn-primary w-full">
            Iniciar sesión
          </Link>
        </>
      )}

      {status === "error" && (
        <>
          <XCircle className="mx-auto h-12 w-12 text-mimo-error dark:text-mimo-error-dark" />
          <h1 className="font-headline text-headline-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
            No pudimos confirmar tu email
          </h1>
          <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            {message}
          </p>
          <Link href="/login" className="mimo-btn-secondary w-full">
            Volver a iniciar sesión
          </Link>
        </>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto h-56 w-full max-w-md animate-pulse rounded-mimo-xl bg-mimo-surface-container-low dark:bg-mimo-surface-container-low-dark" />
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
