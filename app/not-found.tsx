// app/not-found.tsx
import Link from "next/link";
import { Home, Search, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-12 text-center sm:py-20">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
        <Search className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="mb-2 font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
        Página no encontrada
      </h1>
      <p className="mb-8 max-w-md font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
        La página que estás buscando no existe o fue movida. Revisá la URL o
        volvé al inicio para seguir navegando.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="mimo-btn-primary h-12 px-6">
          <Home className="h-4 w-4" aria-hidden="true" />
          Volver al inicio
        </Link>
        <Link
          href="/productos"
          className="mimo-btn-secondary h-12 px-6"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Ver productos
        </Link>
      </div>
    </div>
  );
}