// app/admin/page.tsx
import { prisma } from "@/lib/prisma";
import { Package, ShoppingCart, DollarSign, TrendingUp } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export default async function AdminDashboard() {
  const totalProducts = await prisma.product.count();
  const pendingOrders = await prisma.order.count({ where: { status: "PENDING" } });
  const totalOrders = await prisma.order.count();
  
  const paidOrders = await prisma.order.aggregate({
    where: { status: "PAID" },
    _sum: { total: true },
  });
  const totalRevenue = paidOrders._sum.total || 0;

  const lowStockVariants = await prisma.variant.findMany({
    where: { stock: { lte: 2 } },
    include: { product: true },
    take: 5,
  });

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>

      {/* Tarjetas de Métricas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Ventas Totales"
          value={formatPrice(totalRevenue)}
          icon={<DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />}
        />
        <MetricCard
          title="Pedidos Pendientes"
          value={pendingOrders.toString()}
          icon={<ShoppingCart className="h-6 w-6 text-orange-500 dark:text-orange-400" />}
        />
        <MetricCard
          title="Pedidos Totales"
          value={totalOrders.toString()}
          icon={<TrendingUp className="h-6 w-6 text-brand-600 dark:text-brand-400" />}
        />
        <MetricCard
          title="Productos Activos"
          value={totalProducts.toString()}
          icon={<Package className="h-6 w-6 text-purple-600 dark:text-purple-400" />}
        />
      </div>

      {/* Alerta de Stock */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-xl font-bold text-gray-900 mb-4 dark:text-white">⚠️ Stock Bajo (≤ 2 unidades)</h2>
        {lowStockVariants.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">Todo el stock está en orden.</p>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {lowStockVariants.map((v) => (
              <li key={v.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">{v.product.name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">SKU: {v.sku} | Talle: {v.size} | Color: {v.color}</p>
                </div>
                <span className="bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400 px-3 py-1 rounded-full text-sm font-bold">
                  {v.stock} en stock
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
        <div className="rounded-full bg-gray-50 p-3 dark:bg-gray-800">{icon}</div>
      </div>
    </div>
  );
}