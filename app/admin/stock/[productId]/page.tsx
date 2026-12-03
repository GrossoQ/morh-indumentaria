// app/admin/stock/[productId]/page.tsx
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { StockMatrix } from "@/components/admin/stock-matrix";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function ProductStockPage({
  params,
}: {
  params: { productId: string };
}) {
  const product = await prisma.product.findUnique({
    where: { id: params.productId },
    include: {
      variants: {
        orderBy: [{ color: "asc" }, { size: "asc" }],
      },
    },
  });

  if (!product) return notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/stock" className="inline-flex items-center text-sm text-gray-500 hover:text-brand-600 mb-2 dark:text-gray-400 dark:hover:text-brand-400">
          <ArrowLeft className="mr-1 h-4 w-4" /> Volver a la lista
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Matriz de Stock</h1>
      </div>

      <StockMatrix 
        productId={product.id} 
        productName={product.name} 
        variants={product.variants} 
      />
    </div>
  );
}