// app/(shop)/contacto/page.tsx
import type { Metadata } from "next";
import { MessageCircle, Mail, MapPin } from "lucide-react";

export const metadata: Metadata = {
  title: "Contacto | MORH Indumentaria",
  description: "Ponete en contacto con MORH Indumentaria.",
};

export default function ContactoPage() {
  return (
    <div className="container-page max-w-2xl py-8 sm:py-12">
      <h1 className="mb-6 font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
        Contacto
      </h1>

      <p className="mb-8 font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
        ¿Tenés alguna consulta? Escribinos y te respondemos a la brevedad.
      </p>

      <div className="space-y-4">
        <a
          href="https://wa.me/5491100000000"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo transition-colors hover:border-mimo-primary dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:hover:border-mimo-primary-dark"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark">
            <MessageCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
              WhatsApp
            </p>
            <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              +54 9 11 0000-0000
            </p>
          </div>
        </a>

        <a
          href="mailto:hola@morh.com.ar"
          className="flex items-center gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo transition-colors hover:border-mimo-primary dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:hover:border-mimo-primary-dark"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
            <Mail className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Email
            </p>
            <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              hola@morh.com.ar
            </p>
          </div>
        </a>

        <div className="flex items-center gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-mimo-tertiary-container text-mimo-on-tertiary-container dark:bg-mimo-tertiary-container-dark dark:text-mimo-on-tertiary-container-dark">
            <MapPin className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Dirección
            </p>
            <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              [completar con tu dirección]
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}