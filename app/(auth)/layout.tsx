// app/(auth)/layout.tsx
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      {/* Header mínimo */}
      <header className="w-full px-4 py-4 sm:px-6 sm:py-5">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-mimo-primary-container sm:h-10 sm:w-10 dark:bg-mimo-primary-container-dark">
              <img
                src="/logo-morh.jpg"
                alt="Logo MORH Indumentaria"
                className="h-full w-full scale-105 object-cover"
              />
            </span>
            <div className="flex flex-col">
              <span className="font-headline text-body-lg leading-none text-mimo-on-surface sm:text-title-lg dark:text-mimo-on-surface-dark">
                MORH Indumentaria
              </span>
              <span className="hidden font-body text-label-sm text-mimo-on-surface-variant sm:block dark:text-mimo-on-surface-variant-dark">
                Indumentaria sanitaria
              </span>
            </div>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-3 py-1.5 font-label text-label-sm text-mimo-on-surface transition-colors duration-150 hover:bg-mimo-surface-container-low sm:px-4 sm:py-2 sm:text-label-lg dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Volver a la tienda</span>
            <span className="sm:hidden">Tienda</span>
          </Link>
        </div>
      </header>

      {/* Contenido */}
      <main className="flex flex-1 items-center justify-center px-4 py-4 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}