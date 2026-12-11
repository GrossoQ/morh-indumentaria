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
    <div className="mx-auto max-w-5xl space-y-4 sm:space-y-6">
      <div>
        <Link
          href="/admin/productos"
          className="mb-2 inline-flex items-center text-sm text-gray-500 hover:text-brand-600 dark:text-gray-400 dark:hover:text-brand-400"
        >
          <ArrowLeft className="mr-1 h-4 w-4" /> Volver a productos
        </Link>
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl lg:text-3xl dark:text-white">
          Editar producto
        </h1>
        <p className="mt-1 break-words text-sm text-gray-500 dark:text-gray-400">
          {product.name}
        </p>
      </div>

      <ProductForm initialData={product} />
    </div>
  );
}