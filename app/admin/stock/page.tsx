// app/admin/stock/page.tsx
import { prisma } from "@/lib/prisma";
import { StockList } from "@/components/admin/stock-list";

export default async function StockPage() {
  const products = await prisma.product.findMany({
    where: { status: "ACTIVE" },
    include: {
      variants: {
        select: { stock: true, contextura: true },
      },
    },
    orderBy: { name: "asc" },
  });

  const totalStock = products.reduce(
    (acc, p) => acc + p.variants.reduce((s, v) => s + v.stock, 0),
    0
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
          Gestión de Stock
        </h1>
        <p className="mt-1 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
          {products.length} productos activos · {totalStock} unidades totales
        </p>
      </div>

      <StockList products={products} />
    </div>
  );
}