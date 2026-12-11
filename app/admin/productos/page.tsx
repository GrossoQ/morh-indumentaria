// app/admin/productos/page.tsx
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductsTable } from "@/components/admin/products-table";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { variants: { select: { stock: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="min-w-0 truncate text-xl font-bold text-gray-900 sm:text-2xl lg:text-3xl dark:text-white">
          Productos
        </h1>
        <Link href="/admin/productos/nuevo" className="shrink-0">
          <Button size="sm" className="sm:h-10 sm:px-4 sm:text-sm">
            <Plus className="h-4 w-4 sm:mr-2" />
            <span className="sm:hidden">Nuevo</span>
            <span className="hidden sm:inline">Nuevo producto</span>
          </Button>
        </Link>
      </div>

      <ProductsTable initialProducts={products} />
    </div>
  );
}