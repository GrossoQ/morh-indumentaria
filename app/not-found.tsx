// app/not-found.tsx
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center p-4 text-center">
      <p
        aria-hidden="true"
        className="text-5xl font-bold text-brand-700 sm:text-6xl dark:text-brand-400"
      >
        404
      </p>
      <h1 className="mt-3 text-xl font-semibold text-gray-900 sm:text-2xl dark:text-white">
        No encontramos esta página
      </h1>
      <p className="mt-2 max-w-sm text-gray-600 dark:text-gray-400">
        Puede que el link esté desactualizado o que el producto ya no esté
        disponible.
      </p>

      <div className="mt-6 flex w-full max-w-xs flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row">
        <Link href="/" className="btn-primary">
          Volver al inicio
        </Link>
        <Link href="/productos" className="btn-secondary">
          Ver productos
        </Link>
      </div>
    </main>
  );
}