// app/(shop)/privacidad/page.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidad | MORH Indumentaria",
  description: "Conocé cómo protegemos tus datos personales.",
};

export default function PrivacidadPage() {
  return (
    <div className="container-page max-w-4xl py-8 sm:py-12">
      <h1 className="mb-6 font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
        Política de Privacidad
      </h1>

      <div className="prose prose-sm max-w-none font-body text-mimo-on-surface-variant sm:prose-base dark:prose-invert dark:text-mimo-on-surface-variant-dark">
        <p>
          En MORH Indumentaria cuidamos tu información personal. Esta política
          explica qué datos recopilamos y cómo los usamos.
        </p>

        <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Datos que recopilamos
        </h2>
        <p>
          Nombre, email, teléfono, dirección de envío y datos de facturación
          necesarios para procesar tu pedido.
        </p>

        <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Uso de los datos
        </h2>
        <p>
          Utilizamos tus datos para procesar pedidos, coordinar envíos,
          responder consultas y enviar comunicaciones si nos autorizás.
        </p>

        <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Pagos
        </h2>
        <p>
          Los pagos se procesan a través de Mercado Pago. No almacenamos datos
          de tarjetas en nuestros servidores.
        </p>

        <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Tus derechos
        </h2>
        <p>
          Podés solicitar el acceso, rectificación o eliminación de tus datos
          escribiendo a{" "}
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