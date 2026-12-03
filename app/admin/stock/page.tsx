// app/admin/stock/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function StockPage() {
  const products = await prisma.product.findMany({
    where: { status: "ACTIVE" },
    include: {
      variants: {
        select: { id: true, sku: true, size: true, color: true, stock: true },
      },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Gestión de Stock</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => {
          const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0);
          
          return (
            <Link
              key={product.id}
              href={`/admin/stock/${product.id}`}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-gray-900 dark:hover:border-gray-700"
            >
              <h2 className="text-lg font-bold text-gray-900 line-clamp-1 dark:text-white">{product.name}</h2>
              <p className="text-sm text-gray-500 mt-1 dark:text-gray-400">{product.garmentType} · {product.fabric}</p>
              
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">Stock total:</span>
                <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                  totalStock === 0 ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" : 
                  totalStock < 10 ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" : 
                  "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                }`}>
                  {totalStock} uds
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}