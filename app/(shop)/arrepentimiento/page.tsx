// app/(shop)/arrepentimiento/page.tsx
import type { Metadata } from "next";
import { ArrepentimientoForm } from "@/components/shop/arrepentimiento-form";
export const metadata: Metadata = {
  title: "Botón de Arrepentimiento | MORH Indumentaria",
  description: "Ejercé tu derecho de arrepentimiento conforme a la Ley 24.240.",
};

export default function ArrepentimientoPage() {
  return (
    <div className="container-page py-8 sm:py-12 max-w-2xl">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
        Botón de Arrepentimiento
      </h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        Conforme al artículo 34 de la Ley 24.240 de Defensa del Consumidor, 
        tenés derecho a arrepentirte de tu compra dentro de los 10 días corridos 
        desde la recepción del producto.
      </p>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <ArrepentimientoForm />
      </div>
    </div>
  );
}