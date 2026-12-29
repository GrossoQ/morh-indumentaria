// app/(shop)/checkout/exito/page.tsx
"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, XCircle, ArrowRight } from "lucide-react";
import { useCartStore } from "@/lib/store/cart";

const primaryLink = "mimo-btn-primary h-12 w-full sm:w-auto sm:px-8";
const secondaryLink =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-6 font-label text-label-lg text-mimo-on-surface transition-colors duration-150 hover:bg-mimo-surface-container-low sm:w-auto sm:px-8 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark";

function SuccessContent() {
  const { clearCart } = useCartStore();
  const params = useSearchParams();

  // Mercado Pago vuelve con ?status=approved | pending | failure
  const status = params.get("status") ?? params.get("collection_status");
  const rawRef = params.get("external_reference");
  const orderRef = rawRef && rawRef !== "null" ? rawRef : null;

  const state: "approved" | "pending" | "failed" =
    status === "approved"
      ? "approved"
      : status === "pending" || status === "in_process"
        ? "pending"
        : status === "failure" || status === "rejected"
          ? "failed"
          : "approved"; // sin parámetros: mantiene el comportamiento anterior

  // Solo se vacía el carrito si el pago no fue rechazado
  useEffect(() => {
    if (state !== "failed") clearCart();
  }, [state, clearCart]);

  const content = {
    approved: {
      icon: (
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark">
          <CheckCircle2 className="h-10 w-10" aria-hidden="true" />
        </div>
      ),
      badge: "PEDIDO CONFIRMADO",
      title: "¡Pago exitoso!",
      text: "Gracias por tu compra. Tu pedido está siendo procesado y vas a recibir un email con los detalles.",
    },
    pending: {
      icon: (
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-mimo-tertiary-container text-mimo-on-tertiary-container dark:bg-mimo-tertiary-container-dark dark:text-mimo-on-tertiary-container-dark">
          <Clock className="h-10 w-10" aria-hidden="true" />
        </div>
      ),
      badge: "PAGO PENDIENTE",
      title: "Pago pendiente",
      text: "Estamos esperando la confirmación de tu pago. Cuando se acredite, vas a recibir un email y empezamos a preparar tu pedido.",
    },
    failed: {
      icon: (
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-mimo-error-container text-mimo-on-error-container dark:bg-mimo-error-container-dark dark:text-mimo-on-error-container-dark">
          <XCircle className="h-10 w-10" aria-hidden="true" />
        </div>
      ),
      badge: "PAGO RECHAZADO",
      title: "No pudimos procesar el pago",
      text: "El pago fue rechazado o cancelado. Tu carrito sigue guardado, podés intentarlo de nuevo.",
    },
  }[state];

  return (
    <div
      role="status"
      className="container-page flex flex-col items-center py-12 sm:py-20"
    >
      {/* Banner principal */}
      <div
        className={`w-full max-w-2xl rounded-mimo-xl border p-6 sm:p-10 ${
          state === "approved"
            ? "border-mimo-outline-variant bg-mimo-secondary-container/50 dark:border-mimo-outline-variant-dark dark:bg-mimo-secondary-container-dark/50"
            : state === "pending"
              ? "border-mimo-outline-variant bg-mimo-tertiary-container/40 dark:border-mimo-outline-variant-dark dark:bg-mimo-tertiary-container-dark/40"
              : "border-mimo-outline-variant bg-mimo-error-container/40 dark:border-mimo-outline-variant-dark dark:bg-mimo-error-container-dark/40"
        }`}
      >
        <div className="flex flex-col items-center gap-4 text-center">
          {content.icon}

          <span
            className={`font-mono text-mono-sm tabular-nums ${
              state === "approved"
                ? "text-mimo-on-secondary-container dark:text-mimo-on-secondary-container-dark"
                : state === "pending"
                  ? "text-mimo-on-tertiary-container dark:text-mimo-on-tertiary-container-dark"
                  : "text-mimo-on-error-container dark:text-mimo-on-error-container-dark"
            }`}
          >
            {orderRef ? `PEDIDO ${orderRef} · ${content.badge}` : content.badge}
          </span>

          <h1 className="text-balance font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
            {content.title}
          </h1>

          <p className="max-w-md text-pretty font-body text-body-md text-mimo-on-surface-variant sm:text-body-lg dark:text-mimo-on-surface-variant-dark">
            {content.text}
          </p>
        </div>
      </div>

      {/* Botones de acción */}
      <div className="mt-8 flex w-full max-w-sm flex-col gap-3 sm:mt-10 sm:w-auto sm:max-w-none sm:flex-row">
        {state === "failed" ? (
          <>
            <Link href="/checkout" className={primaryLink}>
              Reintentar el pago
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/carrito" className={secondaryLink}>
              Volver al carrito
            </Link>
          </>
        ) : (
          <>
            <Link href="/" className={primaryLink}>
              Volver al inicio
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/productos" className={secondaryLink}>
              Seguir comprando
            </Link>
          </>
        )}
      </div>

      {/* Ayuda extra */}
      {state !== "failed" && (
        <p className="mt-6 max-w-md text-center font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
          ¿Dudas con tu pedido? Escribinos por WhatsApp y te ayudamos.
        </p>
      )}
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page flex flex-col items-center py-20">
          <div className="h-20 w-20 animate-pulse rounded-full bg-mimo-surface-container dark:bg-mimo-surface-container-dark" />
          <div className="mt-4 h-8 w-48 animate-pulse rounded-full bg-mimo-surface-container dark:bg-mimo-surface-container-dark" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}