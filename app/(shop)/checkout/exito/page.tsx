// app/(shop)/checkout/exito/page.tsx
"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/store/cart";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CheckCircle } from "lucide-react";

export default function SuccessPage() {
  const { clearCart } = useCartStore();

  useEffect(() => {
    // Limpiamos el carrito cuando el cliente vuelve del pago exitoso
    clearCart();
  }, [clearCart]);

  return (
    <div className="container-page py-20 text-center flex flex-col items-center">
      <CheckCircle className="h-20 w-20 text-green-500 mb-6" />
      <h1 className="text-4xl font-bold text-gray-900 mb-4 dark:text-white">¡Pago Exitoso!</h1>
      <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-md">
        Gracias por tu compra. Tu pedido está siendo procesado y recibirás un email con los detalles del envío.
      </p>
      <Link href="/">
        <Button size="lg">Volver al inicio</Button>
      </Link>
    </div>
  );
}