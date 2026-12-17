// app/(shop)/terminos/page.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Términos y Condiciones | MORH Indumentaria",
  description: "Términos y condiciones de uso de MORH Indumentaria.",
};

export default function TerminosPage() {
  return (
    <div className="container-page py-8 sm:py-12 max-w-4xl">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Términos y Condiciones
      </h1>
      
      <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Última actualización: {new Date().toLocaleDateString("es-AR", { day: "2-digit", month: "long", year: "numeric" })}
        </p>

        <h2>1. Información del vendedor</h2>
        <p>
          El presente sitio es operado por <strong>MORH Indumentaria</strong>, 
          con domicilio en [completar con tu dirección] y CUIT [completar con tu CUIT]. 
          Para consultas, podés escribirnos a [completar con tu email].
        </p>

        <h2>2. Objeto</h2>
        <p>
          A través de este sitio se comercializan prendas de indumentaria sanitaria 
          (chaquetas, pantalones y cofias). Los productos se rigen por las 
          condiciones aquí establecidas.
        </p>

        <h2>3. Precios y pagos</h2>
        <p>
          Los precios publicados están expresados en pesos argentinos (ARS) e incluyen 
          todos los impuestos aplicables. Los pagos se procesan a través de Mercado Pago 
          (tarjeta de crédito, débito, dinero en cuenta) o transferencia bancaria.
        </p>

        <h2>4. Envíos</h2>
        <p>
          Ofrecemos envío a todo el país mediante [completar con el medio de envío] y 
          retiro en local sin costo. Los plazos de entrega son estimativos y pueden 
          variar según la localidad.
        </p>

        <h2>5. Cambios y devoluciones</h2>
        <p>
          Consultá nuestra <a href="/devoluciones" className="text-brand-600 hover:underline">Política de cambios y devoluciones</a>.
        </p>

        <h2>6. Derecho de arrepentimiento</h2>
        <p>
          Conforme al artículo 34 de la Ley 24.240 de Defensa del Consumidor, 
          tenés derecho a arrepentirte de la compra dentro de los 10 días corridos 
          desde la recepción del producto. Podés ejercer este derecho a través de 
          nuestra página de <a href="/arrepentimiento" className="text-brand-600 hover:underline">Botón de Arrepentimiento</a>.
        </p>

        <h2>7. Responsabilidad</h2>
        <p>
          MORH Indumentaria no se responsabiliza por daños derivados del uso indebido 
          de los productos. Los colores pueden variar levemente según la configuración 
          de tu pantalla.
        </p>

        <h2>8. Modificaciones</h2>
        <p>
          Nos reservamos el derecho de modificar estos términos en cualquier momento. 
          Las modificaciones entran en vigencia desde su publicación en el sitio.
        </p>
      </div>
    </div>
  );
}