// app/admin/productos/[id]/page.tsx
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";

export default async function EditProductPage({
  params,
}: {
  params: { id: string };
}) {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: {
      images: { orderBy: { position: "asc" } },
      variants: true,
    },
  });

  if (!product) return notFound();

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
          Editar producto
        </h1>
        <p className="mt-1 break-words font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
          {product.name}
        </p>
      </div>

      <ProductForm initialData={product} />
    </div>
  );
}