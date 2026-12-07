// components/layout/footer.tsx
import Link from "next/link";
import { Instagram, MessageCircle } from "lucide-react";

export function Footer() {
  return (
    <>
      <footer className="mt-20 border-t border-gray-200 bg-gray-50 py-12 dark:border-gray-800 dark:bg-gray-950">
        <div className="container-page grid gap-8 md:grid-cols-4">
          <div>
                        <h3 className="text-lg font-bold text-brand-700 dark:text-brand-400">MORH Indumentaria</h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Indumentaria sanitaria de alta calidad. Confort y durabilidad para tus jornadas.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white">Tienda</h4>
            <ul className="mt-4 space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <li><Link href="/productos?genero=mujer" className="hover:text-brand-600 dark:hover:text-brand-400">Mujer</Link></li>
              <li><Link href="/productos?genero=hombre" className="hover:text-brand-600 dark:hover:text-brand-400">Hombre</Link></li>
              <li><Link href="/productos?genero=unisex" className="hover:text-brand-600 dark:hover:text-brand-400">Unisex</Link></li>
              <li><Link href="/productos?garment=cofia" className="hover:text-brand-600 dark:hover:text-brand-400">Cofias</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white">Ayuda</h4>
            <ul className="mt-4 space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <li><Link href="/guia-de-talles" className="hover:text-brand-600 dark:hover:text-brand-400">Guía de talles</Link></li>
              <li><Link href="/envios" className="hover:text-brand-600 dark:hover:text-brand-400">Envíos y devoluciones</Link></li>
              <li><Link href="/contacto" className="hover:text-brand-600 dark:hover:text-brand-400">Contacto</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white">Newsletter</h4>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Recibí ofertas y novedades.</p>
            <form className="mt-4 flex gap-2">
              <input 
                type="email" 
                placeholder="Tu email" 
                className="input" 
              />
              <button type="submit" className="btn-primary">
                Suscribirse
              </button>
            </form>
          </div>
        </div>
      </footer>

      {/* Contenedor de Botones Flotantes (Instagram arriba, WhatsApp abajo) */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
        {/* Botón de Instagram */}
        <a
          href="https://www.instagram.com/morhindumentaria/?hl=es" // <-- Cambiá esto por tu usuario
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 text-white shadow-lg transition-transform hover:scale-110"
          aria-label="Seguinos en Instagram"
        >
          <Instagram className="h-7 w-7" />
        </a>

        {/* Botón de WhatsApp */}
        <a
          href="https://wa.me/5491100000000" // <-- Cambiá esto por tu número real
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white shadow-lg transition-transform hover:scale-110"
          aria-label="Contactar por WhatsApp"
        >
          <MessageCircle className="h-7 w-7" />
        </a>
      </div>
    </>
  );
}