// components/layout/footer.tsx
import Link from "next/link";
import { Instagram, MessageCircle } from "lucide-react";

const linkClass =
  "inline-block py-0.5 hover:text-brand-600 focus-visible:text-brand-600 focus-visible:outline-none focus-visible:underline dark:hover:text-brand-400 dark:focus-visible:text-brand-400";

const titleClass =
  "mb-2 text-sm font-semibold text-gray-900 dark:text-white";

export function Footer() {
  return (
    <>
      <footer className="mt-10 border-t border-gray-200 bg-gray-50 py-6 sm:mt-14 dark:border-gray-800 dark:bg-gray-950">
        <div className="container-page grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4">
          {/* Columna 1: Logo + descripción */}
          <div className="col-span-2 md:col-span-1">
            <h3 className="text-base font-bold text-brand-700 dark:text-brand-400">
              MORH Indumentaria
            </h3>
            <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
              Indumentaria sanitaria de alta calidad. Confort y durabilidad para
              tus jornadas.
            </p>
            <p className="mt-3 text-xs text-gray-400 dark:text-gray-500">
              CUIT: [completar]<br />
              [completar dirección]
            </p>
          </div>

          {/* Columna 2: Tienda */}
          <div>
            <h4 className={titleClass}>Tienda</h4>
            <ul className="text-sm text-gray-500 dark:text-gray-400">
              <li><Link href="/productos?genero=FEMENINO" className={linkClass}>Femenino</Link></li>
              <li><Link href="/productos?genero=MASCULINO" className={linkClass}>Masculino</Link></li>
              <li><Link href="/productos?genero=UNISEX" className={linkClass}>Unisex</Link></li>
              <li><Link href="/productos" className={linkClass}>Ver todo</Link></li>
              <li><Link href="/productos?oferta=true" className={linkClass}>Ofertas</Link></li>
            </ul>
          </div>

          {/* Columna 3: Ayuda */}
          <div>
            <h4 className={titleClass}>Ayuda</h4>
            <ul className="text-sm text-gray-500 dark:text-gray-400">
              <li><Link href="/devoluciones" className={linkClass}>Devoluciones</Link></li>
              <li><Link href="/terminos" className={linkClass}>Términos</Link></li>
              <li><Link href="/privacidad" className={linkClass}>Privacidad</Link></li>
              <li><Link href="/contacto" className={linkClass}>Contacto</Link></li>
            </ul>
          </div>

          {/* Columna 4: Newsletter */}
          <div className="col-span-2 md:col-span-1">
            <h4 className={titleClass}>Newsletter</h4>
            <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
              Recibí ofertas y novedades.
            </p>
            <form className="flex flex-col gap-2 min-[400px]:flex-row md:flex-col xl:flex-row">
              <input
                type="email"
                name="email"
                inputMode="email"
                autoComplete="email"
                aria-label="Tu email"
                placeholder="Tu email"
                className="input min-w-0 flex-1 text-base sm:text-sm"
                required
              />
              <button
                type="submit"
                className="btn-primary shrink-0 whitespace-nowrap px-4 py-2 text-sm"
              >
                Suscribirse
              </button>
            </form>
          </div>
        </div>

        {/* Barra inferior (pr deja lugar a los botones flotantes) */}
        <div className="container-page mt-6 flex flex-col gap-2 border-t border-gray-200 pt-4 pr-16 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between sm:pr-20 dark:border-gray-800 dark:text-gray-400">
          <p>© {new Date().getFullYear()} MORH Indumentaria. Todos los derechos reservados.</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <Link
              href="/arrepentimiento"
              className="font-medium hover:text-brand-600 hover:underline dark:hover:text-brand-400"
            >
              Botón de Arrepentimiento
            </Link>
            <a
              href="https://www.argentina.gob.ar/produccion/defensadelconsumidor"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-brand-600 hover:underline dark:hover:text-brand-400"
            >
              Defensa del Consumidor
            </a>
          </div>
        </div>
      </footer>

      {/* Botones flotantes (más chicos) */}
      <div className="fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] right-3 z-50 flex flex-col gap-2 sm:bottom-5 sm:right-5">
        <a
          href="https://www.instagram.com/morhindumentaria/?hl=es"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 text-white shadow-lg transition-transform hover:scale-110 sm:h-12 sm:w-12"
          aria-label="Seguinos en Instagram"
        >
          <Instagram className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
        </a>

        <a
          href="https://wa.me/5491100000000"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500 text-white shadow-lg transition-transform hover:scale-110 sm:h-12 sm:w-12"
          aria-label="Contactar por WhatsApp"
        >
          <MessageCircle className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
        </a>
      </div>
    </>
  );
}