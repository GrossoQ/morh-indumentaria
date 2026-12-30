// app/(shop)/terminos/page.tsx
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Términos y Condiciones | MORH Indumentaria",
  description: "Términos y condiciones de compra en MORH Indumentaria.",
};

export default function TerminosPage() {
  return (
    <div className="container-page max-w-4xl py-8 sm:py-12">
      <h1 className="mb-6 font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
        Términos y Condiciones
      </h1>

      <div className="prose prose-sm max-w-none font-body text-mimo-on-surface-variant sm:prose-base dark:prose-invert dark:text-mimo-on-surface-variant-dark">
        <p>
          Al realizar una compra en MORH Indumentaria aceptás los siguientes
          términos y condiciones. Te recomendamos leerlos antes de finalizar tu
          pedido.
        </p>

        <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Productos y precios
        </h2>
        <p>
          Los precios están expresados en pesos argentinos (ARS) e incluyen IVA.
          Nos reservamos el derecho de modificar los precios sin previo aviso.
          Las imágenes son ilustrativas; pueden existir variaciones mínimas de
          color según la pantalla.
        </p>

        <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Envíos
        </h2>
        <p>
          Realizamos envíos a todo el país por Correo Argentino, Andreani o moto
          mensajería en CABA y GBA. Los plazos de entrega son estimativos y
          dependen del transporte elegido.
        </p>

        <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Medios de pago
        </h2>
        <p>
          Aceptamos Mercado Pago (tarjetas de crédito, débito y dinero en
          cuenta), transferencia bancaria con 10% de descuento y hasta 6 cuotas
          sin interés según promoción vigente.
        </p>

        <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Cambios y devoluciones
        </h2>
        <p>
          Podés cambiar un producto dentro de los 30 días de recibido siempre
          que esté sin uso y en su embalaje original. Ver el detalle en{" "}
          <Link
            href="/devoluciones"
            className="font-label text-mimo-primary hover:underline dark:text-mimo-primary-dark"
          >
            Cambios y Devoluciones
          </Link>
          .
        </p>

        <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Derecho de arrepentimiento
        </h2>
        <p>
          Conforme a la Ley 24.240, podés arrepentirte de tu compra dentro de
          los 10 días corridos desde la recepción usando el{" "}
          <Link
            href="/arrepentimiento"
            className="font-label text-mimo-primary hover:underline dark:text-mimo-primary-dark"
          >
            Botón de Arrepentimiento
          </Link>
          .
        </p>

        <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Facturación
        </h2>
        <p>
          Emitimos Factura A o B según los datos que nos proporciones. Por favor
          verificá tu CUIT/DNI y datos fiscales al momento de la compra.
        </p>

        <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Contacto
        </h2>
        <p>
          ¿Tenés dudas sobre estos términos? Escribinos a{" "}
          <a
            href="mailto:hola@morh.com.ar"
            className="font-label text-mimo-primary hover:underline dark:text-mimo-primary-dark"
          >
            hola@morh.com.ar
          </a>
          .
        </p>
      </div>
    </div>
  );
}