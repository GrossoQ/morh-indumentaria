// app/admin/stock/page.tsx
import { prisma } from "@/lib/prisma";
import { StockList } from "@/components/admin/stock-list";

export default async function StockPage() {
  const products = await prisma.product.findMany({
    where: { status: "ACTIVE" },
    include: {
      variants: {
        select: { stock: true, contextura: true }, // <-- Agregamos contextura
      },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
          Gestión de Stock
        </h1>
        <p className="text-sm text-gray-500 mt-1 dark:text-gray-400">
          {products.length} productos activos
        </p>
      </div>

      <StockList products={products} />
    </div>
  );
}