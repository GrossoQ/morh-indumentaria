// app/admin/page.tsx
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
  Package,
  ShoppingCart,
  DollarSign,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  TrendingUp,
} from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";

const PAID_STATUSES = ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] as const;

export default async function AdminDashboard() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [
    monthOrders,
    lastMonthOrders,
    paidOrdersMonth,
    lowStockCount,
    lowStockVariants,
    recentOrders,
    ordersLast7Days,
    topItems,
  ] = await Promise.all([
    // Pedidos de este mes
    prisma.order.count({ where: { createdAt: { gte: startOfMonth } } }),
    // Pedidos del mes anterior
    prisma.order.count({
      where: { createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } },
    }),
    // Ventas del mes (solo pagados)
    prisma.order.aggregate({
      where: {
        status: { in: [...PAID_STATUSES] },
        createdAt: { gte: startOfMonth },
      },
      _sum: { total: true },
    }),
    // Cantidad de variantes con stock bajo (≤ minStock)
    prisma.variant.count({ where: { stock: { lte: 2 } } }),
    // Detalle de variantes con stock bajo (para la sección de más abajo)
    prisma.variant.findMany({
      where: { stock: { lte: 2 } },
      include: { product: { select: { id: true, name: true } } },
      orderBy: { stock: "asc" },
      take: 8,
    }),
    // Últimos 5 pedidos
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        orderNumber: true,
        guestName: true,
        userId: true,
        status: true,
        total: true,
        createdAt: true,
        shippingMethod: true,
      },
    }),
    // Pedidos de los últimos 7 días (para el gráfico)
    prisma.order.findMany({
      where: {
        status: { in: [...PAID_STATUSES] },
        createdAt: { gte: sevenDaysAgo },
      },
      select: { total: true, createdAt: true },
    }),
    // Más vendidos (top 3)
    prisma.orderItem.groupBy({
      by: ["productName"],
      _sum: { quantity: true, subtotal: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 3,
    }),
  ]);

  const monthRevenue = paidOrdersMonth._sum.total || 0;

  // % de cambio vs mes anterior
  const ordersChange =
    lastMonthOrders > 0
      ? Math.round(((monthOrders - lastMonthOrders) / lastMonthOrders) * 100)
      : null;

  // Agrupar ventas por día (últimos 7 días)
  const dayBuckets: { date: Date; label: string; total: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const label = d
      .toLocaleDateString("es-AR", { weekday: "short" })
      .replace(".", "")
      .slice(0, 3);
    dayBuckets.push({ date: d, label, total: 0 });
  }
  for (const o of ordersLast7Days) {
    const od = new Date(o.createdAt);
    od.setHours(0, 0, 0, 0);
    const bucket = dayBuckets.find((b) => b.date.getTime() === od.getTime());
    if (bucket) bucket.total += o.total;
  }
  const weeklyTotal = dayBuckets.reduce((acc, b) => acc + b.total, 0);
  const maxBucket = Math.max(1, ...dayBuckets.map((b) => b.total));
  const isToday = (d: Date) => d.toDateString() === now.toDateString();

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
            Resumen de la tienda
          </h1>
          <p className="mt-1 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Ventas y logística en tiempo real
          </p>
        </div>
        <Link
          href="/admin/productos/nuevo"
          className="mimo-btn-primary h-11 px-5 text-sm"
        >
          <Package className="h-4 w-4" aria-hidden="true" />
          Nuevo producto
        </Link>
      </div>

      {/* ===== 4 KPIs ===== */}
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <MetricCard
          title="Ventas del mes"
          value={formatPrice(monthRevenue)}
          icon={<DollarSign className="h-5 w-5 sm:h-6 sm:w-6" />}
          iconBg="bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark"
        />
        <MetricCard
          title="Pedidos del mes"
          value={monthOrders.toString()}
          icon={<ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6" />}
          iconBg="bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark"
          hint={
            ordersChange !== null
              ? `${ordersChange >= 0 ? "+" : ""}${ordersChange}% vs. mes anterior`
              : undefined
          }
        />
        <MetricCard
          title="Alertas de stock"
          value={lowStockCount.toString()}
          icon={<AlertTriangle className="h-5 w-5 sm:h-6 sm:w-6" />}
          iconBg="bg-mimo-tertiary-container text-mimo-on-tertiary-container dark:bg-mimo-tertiary-container-dark dark:text-mimo-on-tertiary-container-dark"
          href="/admin/stock"
          hint={lowStockCount > 0 ? "Ver alertas →" : "Stock en orden"}
        />
        <MetricCard
          title="Pedidos pendientes"
          value={monthOrders.toString()}
          icon={<TrendingUp className="h-5 w-5 sm:h-6 sm:w-6" />}
          iconBg="bg-mimo-lilac-container text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark"
        />
      </div>

      {/* ===== Gráfico 7 días + Más vendidos ===== */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
        {/* Gráfico */}
        <article className="flex flex-col gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo lg:col-span-7 lg:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                Ventas de los últimos 7 días
              </h2>
              <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                Total semanal: {formatPrice(weeklyTotal)}
              </p>
            </div>
            <BarChart3
              className="h-5 w-5 text-mimo-primary dark:text-mimo-primary-dark"
              aria-hidden="true"
            />
          </div>

          <div className="grid h-44 grid-cols-7 items-end gap-2 border-b border-mimo-outline-variant pb-2 sm:gap-3 dark:border-mimo-outline-variant-dark">
            {dayBuckets.map((b, i) => {
              const pct = Math.round((b.total / maxBucket) * 100);
              const today = isToday(b.date);
              return (
                <div
                  key={i}
                  className="flex h-full flex-col items-center justify-end gap-1.5"
                  title={`${b.label}: ${formatPrice(b.total)}`}
                >
                  <div
                    className={`w-full max-w-[36px] rounded-t-mimo-sm ${
                      today
                        ? "bg-mimo-primary dark:bg-mimo-primary-dark"
                        : "bg-mimo-primary-container dark:bg-mimo-primary-container-dark"
                    }`}
                    style={{ height: `${Math.max(pct, 4)}%` }}
                  />
                  <span
                    className={`font-mono text-label-sm ${
                      today
                        ? "text-mimo-primary dark:text-mimo-primary-dark"
                        : "text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
                    }`}
                  >
                    {today ? "Hoy" : b.label}
                  </span>
                </div>
              );
            })}
          </div>
        </article>

        {/* Más vendidos */}
        <article className="flex flex-col gap-3 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo lg:col-span-5 lg:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Más vendidos
            </h2>
            <Link
              href="/admin/productos"
              className="font-label text-label-sm text-mimo-primary hover:underline dark:text-mimo-primary-dark"
            >
              Ver todos
            </Link>
          </div>

          {topItems.length === 0 ? (
            <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              Todavía no hay ventas registradas.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {topItems.map((item) => (
                <li
                  key={item.productName}
                  className="flex items-center justify-between gap-3 rounded-mimo-md bg-mimo-surface-container-low p-2.5 dark:bg-mimo-surface-container-low-dark"
                >
                  <div className="min-w-0">
                    <p className="truncate font-headline text-body-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      {item.productName}
                    </p>
                    <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      {item._sum.quantity ?? 0} unidades
                    </p>
                  </div>
                  <span className="shrink-0 font-headline text-title-md tabular-nums text-mimo-primary dark:text-mimo-primary-dark">
                    {formatPrice(item._sum.subtotal ?? 0)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>

      {/* ===== Últimos pedidos ===== */}
      <section className="flex flex-col gap-3 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo lg:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
            Últimos pedidos
          </h2>
          <Link
            href="/admin/pedidos"
            className="font-label text-label-sm text-mimo-primary hover:underline dark:text-mimo-primary-dark"
          >
            Ir a Pedidos →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Todavía no hay pedidos.
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-mimo-outline-variant dark:divide-mimo-outline-variant-dark">
            {recentOrders.map((o) => (
              <li
                key={o.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="font-mono text-mono-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    #{o.orderNumber}
                  </p>
                  <p className="truncate font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                    {o.guestName || "Cliente"} · {formatDate(o.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-headline text-title-md tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    {formatPrice(o.total)}
                  </span>
                  <StatusBadge status={o.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function MetricCard({
  title,
  value,
  icon,
  iconBg,
  hint,
  href,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  iconBg: string;
  hint?: string;
  href?: string;
}) {
  const content = (
    <div className="flex min-w-0 items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
          {title}
        </p>
        <p className="mt-1 break-words font-headline text-headline-md tabular-nums text-mimo-on-surface sm:mt-2 dark:text-mimo-on-surface-dark">
          {value}
        </p>
        {hint && (
          <p className="mt-1 font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            {hint}
          </p>
        )}
      </div>
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:h-11 sm:w-11 ${iconBg}`}
      >
        {icon}
      </span>
    </div>
  );

  const base =
    "min-w-0 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo sm:p-5 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark";

  if (href) {
    return (
      <Link href={href} className={`${base} transition-colors hover:border-mimo-primary dark:hover:border-mimo-primary-dark`}>
        {content}
      </Link>
    );
  }
  return <div className={base}>{content}</div>;
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING:
      "bg-mimo-lilac-container text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark",
    PAID: "bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark",
    PREPARING:
      "bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark",
    SHIPPED:
      "bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark",
    DELIVERED:
      "bg-mimo-surface-container text-mimo-on-surface dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-dark",
    CANCELLED:
      "bg-mimo-error-container text-mimo-on-error-container dark:bg-mimo-error-container-dark dark:text-mimo-on-error-container-dark",
    REFUNDED:
      "bg-mimo-surface-container text-mimo-on-surface dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-dark",
  };
  const labels: Record<string, string> = {
    PENDING: "Pendiente",
    PAID: "Pagado",
    PREPARING: "En preparación",
    SHIPPED: "Enviado",
    DELIVERED: "Entregado",
    CANCELLED: "Cancelado",
    REFUNDED: "Reembolsado",
  };
  return (
    <span
      className={`inline-flex shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 font-body text-label-sm ${
        styles[status] || "bg-mimo-surface-container text-mimo-on-surface"
      }`}
    >
      {labels[status] || status}
    </span>
  );
}