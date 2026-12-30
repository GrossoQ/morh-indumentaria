// app/(shop)/arrepentimiento/page.tsx
import type { Metadata } from "next";
import { ArrepentimientoForm } from "@/components/shop/arrepentimiento-form";

export const metadata: Metadata = {
  title: "Botón de Arrepentimiento | MORH Indumentaria",
  description: "Ejercé tu derecho de arrepentimiento conforme a la Ley 24.240.",
};

export default function ArrepentimientoPage() {
  return (
    <div className="container-page max-w-2xl py-8 sm:py-12">
      <h1 className="mb-2 font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
        Botón de Arrepentimiento
      </h1>
      <p className="mb-6 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
        Conforme al artículo 34 de la Ley 24.240 de Defensa del Consumidor,
        tenés derecho a arrepentirte de tu compra dentro de los 10 días corridos
        desde la recepción del producto.
      </p>

      <div className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-6 shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
        <ArrepentimientoForm />
      </div>
    </div>
  );
}