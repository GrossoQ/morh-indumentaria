// app/(shop)/privacidad/page.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidad | MORH Indumentaria",
  description: "Cómo protegemos tus datos personales en MORH Indumentaria.",
};

export default function PrivacidadPage() {
  return (
    <div className="container-page py-8 sm:py-12 max-w-4xl">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Política de Privacidad
      </h1>
      
      <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Última actualización: {new Date().toLocaleDateString("es-AR", { day: "2-digit", month: "long", year: "numeric" })}
        </p>

        <h2>1. Datos que recopilamos</h2>
        <p>
          Cuando realizás una compra o te registrás en nuestro sitio, recopilamos:
        </p>
        <ul>
          <li>Nombre y apellido</li>
          <li>Dirección de email</li>
          <li>Teléfono</li>
          <li>Dirección de envío</li>
        </ul>

        <h2>2. Uso de los datos</h2>
        <p>
          Utilizamos tus datos para: procesar tu pedido, coordinar el envío, enviarte 
          novedades (si lo autorizás) y mejorar nuestros servicios.
        </p>

        <h2>3. Compartir datos con terceros</h2>
        <p>
          Compartimos tus datos estrictamente con los proveedores necesarios para 
          procesar tu compra: Mercado Pago (pagos) y el correo (envíos). No vendemos 
          tus datos a terceros.
        </p>

        <h2>4. Cookies</h2>
        <p>
          Utilizamos cookies para mantener tu carrito de compras y recordar tus 
          preferencias. Podés desactivar las cookies en tu navegador.
        </p>

        <h2>5. Tus derechos</h2>
        <p>
          Conforme a la Ley 25.326 de Protección de Datos Personales, tenés derecho 
          a acceder, rectificar y suprimir tus datos. Para ejercerlos, escribinos a 
          [completar con tu email].
        </p>

        <h2>6. Seguridad</h2>
        <p>
          Tus datos se transmiten cifrados mediante HTTPS y se almacenan en servidores 
          seguros. Las contraseñas se guardan hasheadas.
        </p>
      </div>
    </div>
  );
}