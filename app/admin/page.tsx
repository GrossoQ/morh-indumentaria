// app/admin/page.tsx
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Package, ShoppingCart, DollarSign, TrendingUp } from "lucide-react";
import { formatPrice } from "@/lib/utils";

// Estados que cuentan como venta cobrada.
// Ajustalos a los nombres de tu enum de Prisma.
const PAID_STATUSES = ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] as const;

export default async function AdminDashboard() {
  const [totalProducts, pendingOrders, totalOrders, paidOrders, lowStockVariants] =
    await Promise.all([
      prisma.product.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.count(),
      prisma.order.aggregate({
        where: { status: { in: [...PAID_STATUSES] } },
        _sum: { total: true },
      }),
      prisma.variant.findMany({
        where: { stock: { lte: 2 } },
        include: { product: { select: { id: true, name: true } } },
        orderBy: { stock: "asc" },
        take: 8,
      }),
    ]);

  const totalRevenue = paidOrders._sum.total || 0;

  return (
    <div className="space-y-6 sm:space-y-8">
      <h1 className="text-xl font-bold text-gray-900 sm:text-2xl lg:text-3xl dark:text-white">
        Dashboard
      </h1>

      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <MetricCard
          title="Ventas totales"
          value={formatPrice(totalRevenue)}
          icon={<DollarSign className="h-5 w-5 text-green-600 sm:h-6 sm:w-6 dark:text-green-400" />}
        />
        <MetricCard
          title="Pedidos pendientes"
          value={pendingOrders.toString()}
          icon={<ShoppingCart className="h-5 w-5 text-orange-500 sm:h-6 sm:w-6 dark:text-orange-400" />}
        />
        <MetricCard
          title="Pedidos totales"
          value={totalOrders.toString()}
          icon={<TrendingUp className="h-5 w-5 text-brand-600 sm:h-6 sm:w-6 dark:text-brand-400" />}
        />
        <MetricCard
          title="Productos"
          value={totalProducts.toString()}
          icon={<Package className="h-5 w-5 text-purple-600 sm:h-6 sm:w-6 dark:text-purple-400" />}
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="mb-2 text-lg font-bold text-gray-900 sm:mb-4 sm:text-xl dark:text-white">
          ⚠️ Stock bajo (≤ 2 unidades)
        </h2>

        {lowStockVariants.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">
            Todo el stock está en orden.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {lowStockVariants.map((v) => (
              <li key={v.id}>
                <Link
                  href={`/admin/productos/${v.product.id}`}
                  className="-mx-2 flex flex-col gap-2 rounded-lg px-2 py-3 hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between sm:gap-4 dark:hover:bg-gray-800/50"
                >
                  <div className="min-w-0">
                    <p className="break-words font-medium text-gray-900 dark:text-gray-100">
                      {v.product.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Talle: {v.size} <span className="mx-1">|</span> Color: {v.color}
                    </p>
                    <p className="break-all text-xs text-gray-400 dark:text-gray-500">
                      SKU: {v.sku}
                    </p>
                  </div>
                  <span
                    className={`w-fit shrink-0 rounded-full px-3 py-1 text-sm font-bold ${
                      v.stock <= 0
                        ? "bg-red-600 text-white dark:bg-red-700"
                        : "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400"
                    }`}
                  >
                    {v.stock <= 0 ? "Agotado" : `${v.stock} en stock`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function MetricCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {title}
          </p>
          <p className="mt-1 break-words text-xl font-bold text-gray-900 sm:mt-2 sm:text-2xl dark:text-white">
            {value}
          </p>
        </div>
        <div className="shrink-0 rounded-full bg-gray-50 p-2.5 sm:p-3 dark:bg-gray-800">
          {icon}
        </div>
      </div>
    </div>
  );
}