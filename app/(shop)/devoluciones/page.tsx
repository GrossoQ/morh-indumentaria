// app/(shop)/devoluciones/page.tsx
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cambios y Devoluciones | MORH Indumentaria",
  description: "Conocé nuestra política de cambios y devoluciones.",
};

export default function DevolucionesPage() {
  return (
    <div className="container-page py-8 sm:py-12 max-w-4xl">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Cambios y Devoluciones
      </h1>
      
      <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none">
        <h2>Cambios</h2>
        <p>
          Podés cambiar un producto dentro de los 30 días de recibido, siempre que:
        </p>
        <ul>
          <li>El producto esté sin uso y en su embalaje original.</li>
          <li>Conserves la etiqueta y el comprobante de compra.</li>
          <li>El talle o color esté disponible.</li>
        </ul>

        <h2>Devoluciones</h2>
        <p>
          Si el producto presenta fallas de fábrica, podés devolverlo sin costo 
          dentro de los 10 días de recibido. Te devolveremos el dinero por el mismo 
          medio de pago.
        </p>

        <h2>Derecho de arrepentimiento</h2>
        <p>
          Conforme a la Ley 24.240, podés arrepentirte de tu compra dentro de los 
          10 días corridos desde la recepción. Usá el{" "}
          <Link href="/arrepentimiento" className="text-brand-600 hover:underline">
            Botón de Arrepentimiento
          </Link>.
        </p>

        <h2>Costos de envío</h2>
        <p>
          En caso de cambio por talle incorrecto, el costo del envío corre por cuenta 
          del cliente. En caso de falla de fábrica, el envío es gratuito.
        </p>

        <h2>Contacto</h2>
        <p>
          Para gestionar un cambio o devolución, escribinos a [completar con tu email] 
          o por WhatsApp al [completar con tu número].
        </p>
      </div>
    </div>
  );
}