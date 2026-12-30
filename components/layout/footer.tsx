// components/layout/footer.tsx
import Link from "next/link";
import { Instagram, MessageCircle } from "lucide-react";

const linkClass =
  "inline-block py-0.5 font-body text-body-sm text-mimo-on-surface-variant hover:text-mimo-primary focus-visible:text-mimo-primary focus-visible:outline-none focus-visible:underline dark:text-mimo-on-surface-variant-dark dark:hover:text-mimo-primary-dark dark:focus-visible:text-mimo-primary-dark";

const titleClass =
  "mb-2 font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark";

const chipClass =
  "inline-block rounded-sm border border-mimo-outline-variant bg-mimo-surface-container-lowest px-3 py-1 font-body text-label-sm text-mimo-on-surface dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark";

export function Footer() {
  return (
    <>
      <footer className="border-t border-mimo-outline-variant bg-mimo-surface-container-low pt-12 pb-8 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 border-b border-mimo-outline-variant px-4 pb-10 sm:grid-cols-2 lg:grid-cols-12 lg:px-6 dark:border-mimo-outline-variant-dark">
          {/* Columna 1: Marca + WhatsApp */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-mimo-primary-container dark:bg-mimo-primary-container-dark">
                <img
                  src="/logo-morh.jpg"
                  alt="Logo MORH Indumentaria"
                  className="h-full w-full scale-105 object-cover"
                />
              </span>
              <span className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                MORH Indumentaria
              </span>
            </div>
            <p className="text-pretty font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              Indumentaria sanitaria diseñada y confeccionada en Argentina para
              acompañar tu vocación.
            </p>
            <a
              href="https://wa.me/5491100000000"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 self-start rounded-full bg-mimo-secondary-container px-4 py-2.5 font-label text-label-lg text-mimo-on-secondary-container transition-opacity duration-150 hover:opacity-90 dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp: +54 9 11 5555-0192</span>
            </a>
          </div>

          {/* Columna 2: Redes */}
          <div className="flex flex-col gap-3 lg:col-span-2">
            <h3 className={titleClass}>Redes</h3>
            <ul className="flex flex-col gap-2">
              <li>
                <a
                  href="https://www.instagram.com/morhindumentaria/?hl=es"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  Instagram @morhindumentaria
                </a>
              </li>
              <li>
                <a
                  href="https://www.tiktok.com/@morhindumentaria?_r=1&_t=ZS-9CeJDrM3qvE"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  TikTok @morhindumentaria
                </a>
              </li>
              <li>
                <a
                  href="https://www.facebook.com/share/1FpNim3oHx/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  Facebook MORH Indumentaria
                </a>
              </li>
            </ul>
          </div>

          {/* Columna 3: Medios de pago */}
          <div className="flex flex-col gap-3 lg:col-span-3">
            <h3 className={titleClass}>Medios de pago</h3>
            <div className="flex flex-wrap gap-2">
              <span className={chipClass}>Mercado Pago</span>
              <span className={chipClass}>Visa / Mastercard</span>
              <span className={chipClass}>6 cuotas sin interés</span>
            </div>
          </div>

          {/* Columna 4: Envíos */}
          <div className="flex flex-col gap-3 lg:col-span-3">
            <h3 className={titleClass}>Envíos a todo el país</h3>
            <div className="flex flex-wrap gap-2">
              <span className={chipClass}>Correo Argentino</span>
              <span className={chipClass}>Envío a domicilio</span>
            </div>
          </div>
        </div>

        {/* Barra inferior */}
        <div className="mx-auto mt-6 flex max-w-7xl flex-col gap-2 px-4 pr-16 font-body text-label-sm text-mimo-on-surface-variant sm:flex-row sm:items-center sm:justify-between sm:pr-20 lg:px-6 dark:text-mimo-on-surface-variant-dark">
          <span>
            © {new Date().getFullYear()} MORH Indumentaria · Hecho en Argentina
          </span>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <Link
              href="/arrepentimiento"
              className="font-medium hover:text-mimo-primary hover:underline dark:hover:text-mimo-primary-dark"
            >
              Botón de Arrepentimiento
            </Link>
            <a
              href="https://www.argentina.gob.ar/produccion/defensadelconsumidor"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-mimo-primary hover:underline dark:hover:text-mimo-primary-dark"
            >
              Defensa del Consumidor
            </a>
          </div>
        </div>
      </footer>

      {/* Botones flotantes */}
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