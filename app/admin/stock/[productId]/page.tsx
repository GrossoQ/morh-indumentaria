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
        <Link
          href="/admin/stock"
          className="inline-flex items-center text-sm text-gray-500 hover:text-brand-600 mb-2 dark:text-gray-400 dark:hover:text-brand-400"
        >
          <ArrowLeft className="mr-1 h-4 w-4" /> Volver a la lista
        </Link>
        
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              Matriz de Stock
            </h1>
            <p className="text-lg font-semibold text-brand-700 mt-1 dark:text-brand-400">
              {product.name}
            </p>
            {/* Datos importantes del producto */}
            <div className="mt-2 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full bg-gray-100 px-3 py-1 font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                {product.garmentType === "JACKET" && "👕 Chaqueta"}
                {product.garmentType === "PANTS" && "👖 Pantalón"}
                {product.garmentType === "CAP" && "🧢 Cofia"}
              </span>
              <span className="rounded-full bg-gray-100 px-3 py-1 font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                Estilo: {product.gender === "FEMENINO" ? "Femenino" : product.gender === "MASCULINO" ? "Masculino" : "Unisex"}
              </span>
              <span className="rounded-full bg-gray-100 px-3 py-1 font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                Tela: {product.fabric}
              </span>
            </div>
          </div>
        </div>
      </div>

      <StockMatrix
        productId={product.id}
        productName={product.name}
        variants={product.variants}
      />
    </div>
  );
}