// app/admin/reportes/page.tsx
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { BarChart3, TrendingUp, Boxes } from "lucide-react";

export default async function AdminReportsPage() {
  const orders = await prisma.order.findMany({
    where: { status: "PAID" },
    include: { items: true },
  });

  const totalRevenue = orders.reduce((acc, order) => acc + order.total, 0);
  const totalOrders = orders.length;
  const averageTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const productSales: Record<string, number> = {};
  const sizeSales: Record<string, number> = {};

  orders.forEach((order) => {
    order.items.forEach((item) => {
      productSales[item.productName] = (productSales[item.productName] || 0) + item.quantity;
      sizeSales[item.size] = (sizeSales[item.size] || 0) + item.quantity;
    });
  });

  const topProducts = Object.entries(productSales).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topSizes = Object.entries(sizeSales).sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Reportes</h1>
        <p className="text-gray-500 mt-1 dark:text-gray-400">Resumen de rendimiento de la tienda.</p>
      </div>

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Ingresos Totales</p>
              <p className="mt-2 text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white truncate">
                {formatPrice(totalRevenue)}
              </p>
            </div>
            <div className="rounded-full bg-green-50 p-3 shrink-0 dark:bg-green-900/30">
              <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Ticket Promedio</p>
              <p className="mt-2 text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white truncate">
                {formatPrice(averageTicket)}
              </p>
            </div>
            <div className="rounded-full bg-brand-50 p-3 shrink-0 dark:bg-brand-900/30">
              <BarChart3 className="h-6 w-6 text-brand-600 dark:text-brand-400" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Órdenes Pagadas</p>
              <p className="mt-2 text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white truncate">
                {totalOrders}
              </p>
            </div>
            <div className="rounded-full bg-purple-50 p-3 shrink-0 dark:bg-purple-900/30">
              <Boxes className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-lg font-bold text-gray-900 mb-4 dark:text-white">Top 5 Productos</h2>
          {topProducts.length === 0 ? (
            <p className="text-gray-500 text-sm dark:text-gray-400">No hay ventas registradas.</p>
          ) : (
            <ul className="space-y-4">
              {topProducts.map(([name, qty], index) => (
                <li key={name} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                      {index + 1}
                    </span>
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{name}</span>
                  </div>
                  <span className="text-sm font-bold text-brand-600 dark:text-brand-400 shrink-0">{qty} vendidos</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-lg font-bold text-gray-900 mb-4 dark:text-white">Talles más vendidos</h2>
          {topSizes.length === 0 ? (
            <p className="text-gray-500 text-sm dark:text-gray-400">No hay ventas registradas.</p>
          ) : (
            <ul className="space-y-4">
              {topSizes.map(([size, qty], index) => (
                <li key={size} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                      {index + 1}
                    </span>
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">Talle {size}</span>
                  </div>
                  <span className="text-sm font-bold text-surgical-600 dark:text-surgical-400 shrink-0">{qty} uds.</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}