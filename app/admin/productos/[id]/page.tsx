// app/admin/productos/[id]/page.tsx
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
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
    <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Editar Producto</h1>
      <ProductForm initialData={product} />
    </div>
  );
}