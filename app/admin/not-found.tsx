// app/admin/not-found.tsx
"use client"; // <-- Agregamos esto para forzar que se renderice en el cliente

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

export default function AdminNotFound() {
  return (
    <div className="flex h-full min-h-[70vh] flex-col items-center justify-center p-4 text-center">
      <div className="rounded-full bg-red-50 p-4 mb-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Página no encontrada</h1>
      <p className="text-gray-500 mb-8 max-w-md">
        La sección que estás buscando no existe o fue movida. Verificá la URL o volvé al panel principal.
      </p>
      <Link href="/admin">
        <Button size="lg">
          Volver al Dashboard
        </Button>
      </Link>
    </div>
  );
}