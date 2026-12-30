// app/admin/productos/nuevo/page.tsx
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";

export default function NewProductPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-5 sm:space-y-6">
      <div>
        <Link
          href="/admin/productos"
          className="mb-2 inline-flex items-center gap-1.5 font-label text-label-sm text-mimo-on-surface-variant hover:text-mimo-primary dark:text-mimo-on-surface-variant-dark dark:hover:text-mimo-primary-dark"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver a productos
        </Link>
        <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
          Nuevo producto
        </h1>
      </div>

      <ProductForm />
    </div>
  );
}