// app/(shop)/checkout/exito/page.tsx
"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle, Clock, XCircle } from "lucide-react";
import { useCartStore } from "@/lib/store/cart";

const primaryLink =
  "btn-primary flex h-12 w-full items-center justify-center text-base sm:w-auto sm:px-8";
const secondaryLink =
  "flex h-12 w-full items-center justify-center rounded-lg border border-gray-300 bg-white text-base font-medium text-gray-800 hover:bg-gray-50 sm:w-auto sm:px-8 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800";

function SuccessContent() {
  const { clearCart } = useCartStore();
  const params = useSearchParams();

  // Mercado Pago vuelve con ?status=approved | pending | failure
  const status = params.get("status") ?? params.get("collection_status");
  const orderRef = params.get("external_reference");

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
      icon: <CheckCircle className="h-16 w-16 text-green-500 sm:h-20 sm:w-20" aria-hidden="true" />,
      title: "¡Pago exitoso!",
      text: "Gracias por tu compra. Tu pedido está siendo procesado y vas a recibir un email con los detalles.",
    },
    pending: {
      icon: <Clock className="h-16 w-16 text-yellow-500 sm:h-20 sm:w-20" aria-hidden="true" />,
      title: "Pago pendiente",
      text: "Estamos esperando la confirmación de tu pago. Cuando se acredite, vas a recibir un email y empezamos a preparar tu pedido.",
    },
    failed: {
      icon: <XCircle className="h-16 w-16 text-red-500 sm:h-20 sm:w-20" aria-hidden="true" />,
      title: "No pudimos procesar el pago",
      text: "El pago fue rechazado o cancelado. Tu carrito sigue guardado, podés intentarlo de nuevo.",
    },
  }[state];

  return (
    <div
      role="status"
      className="container-page flex flex-col items-center py-12 text-center sm:py-20"
    >
      <div className="mb-5 sm:mb-6">{content.icon}</div>
      <h1 className="mb-3 text-2xl font-bold text-gray-900 sm:mb-4 sm:text-4xl dark:text-white">
        {content.title}
      </h1>
      <p className="mb-6 max-w-md text-base text-gray-600 sm:mb-8 sm:text-lg dark:text-gray-400">
        {content.text}
      </p>

      {orderRef && state !== "failed" && (
        <p className="mb-6 rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300">
          Referencia del pedido:{" "}
          <span className="break-all font-mono font-semibold text-gray-900 dark:text-white">
            {orderRef}
          </span>
        </p>
      )}

      <div className="flex w-full max-w-sm flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row">
        {state === "failed" ? (
          <>
            <Link href="/checkout" className={primaryLink}>
              Reintentar el pago
            </Link>
            <Link href="/carrito" className={secondaryLink}>
              Volver al carrito
            </Link>
          </>
        ) : (
          <>
            <Link href="/" className={primaryLink}>
              Volver al inicio
            </Link>
            <Link href="/productos" className={secondaryLink}>
              Seguir comprando
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="container-page py-20" />}>
      <SuccessContent />
    </Suspense>
  );
}