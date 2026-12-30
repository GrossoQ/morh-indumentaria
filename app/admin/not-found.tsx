// app/admin/not-found.tsx
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function AdminNotFound() {
  return (
    <div className="flex h-full min-h-[70vh] flex-col items-center justify-center p-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-mimo-error-container text-mimo-on-error-container dark:bg-mimo-error-container-dark dark:text-mimo-on-error-container-dark">
        <AlertCircle className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="mb-2 font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
        Página no encontrada
      </h1>
      <p className="mb-8 max-w-md font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
        La sección que estás buscando no existe o fue movida. Verificá la URL o
        volvé al panel principal.
      </p>
      <Link href="/admin">
        <Button size="lg">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Volver al Dashboard
        </Button>
      </Link>
    </div>
  );
}