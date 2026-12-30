// app/admin/reportes/page.tsx
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import {
  TrendingUp,
  BarChart3,
  Repeat,
  AlertTriangle,
  CreditCard,
  Truck,
  Info,
} from "lucide-react";
import { ReportsExportButton } from "@/components/admin/reports-export-button";
import { ReportsPeriodSelector } from "@/components/admin/reports-period-selector";

const PAID_STATUSES = ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] as const;

const PAYMENT_LABELS: Record<string, string> = {
  MERCADO_PAGO: "Mercado Pago",
  TRANSFER: "Transferencia",
  CASH: "Efectivo",
};

const SHIPPING_LABELS: Record<string, string> = {
  PICKUP: "Retiro en local",
  CORREO_ARGENTINO: "Correo Argentino",
  ANDREANI: "Andreani",
};

function getPeriodRange(period: string) {
  const now = new Date();
  const from = new Date();
  if (period === "quarter") {
    from.setMonth(now.getMonth() - 3);
  } else if (period === "year") {
    from.setMonth(0, 1);
    from.setHours(0, 0, 0, 0);
  } else {
    // default: últimos 30 días
    from.setDate(now.getDate() - 30);
  }
  return { from, to: now };
}

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: { period?: string };
}) {
  const period = searchParams.period || "30d";
  const { from, to } = getPeriodRange(period);

  const orders = await prisma.order.findMany({
    where: {
      status: { in: [...PAID_STATUSES] },
      createdAt: { gte: from, lte: to },
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
  const totalOrders = orders.length;
  const averageTicket =
    totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  // Tasa de recompra: clientes con ≥ 2 pedidos en el período / clientes con ≥ 1 pedido
  const customerCounts: Record<string, number> = {};
  for (const order of orders) {
    const key = order.userId || order.guestEmail || "";
    if (key) customerCounts[key] = (customerCounts[key] || 0) + 1;
  }
  const customersWithOrders = Object.keys(customerCounts).length;
  const repeatCustomers = Object.values(customerCounts).filter(
    (c) => c >= 2
  ).length;
  const repeatRate =
    customersWithOrders > 0
      ? Math.round((repeatCustomers / customersWithOrders) * 100)
      : 0;

  // Ingresos por categoría
  const productNames = Array.from(
    new Set(orders.flatMap((o) => o.items.map((i) => i.productName)))
  );
  const productsMeta = await prisma.product.findMany({
    where: { name: { in: productNames } },
    select: { name: true, line: true, garmentType: true },
  });
  const nameToCategory = new Map<string, string>();
  for (const p of productsMeta) {
    const cat =
      p.line ||
      (p.garmentType === "JACKET"
        ? "Chaquetas"
        : p.garmentType === "PANTS"
          ? "Pantalones"
          : "Cofias");
    nameToCategory.set(p.name, cat);
  }

  const revenueByCategory: Record<string, number> = {};
  for (const order of orders) {
    for (const item of order.items) {
      const cat = nameToCategory.get(item.productName) || "Otros";
      revenueByCategory[cat] = (revenueByCategory[cat] || 0) + item.subtotal;
    }
  }
  const categoryEntries = Object.entries(revenueByCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({
      label,
      value,
      pct: totalRevenue > 0 ? Math.round((value / totalRevenue) * 100) : 0,
    }));

  // Medios de pago
  const paymentCounts: Record<string, number> = {};
  for (const order of orders) {
    paymentCounts[order.paymentMethod] =
      (paymentCounts[order.paymentMethod] || 0) + 1;
  }
  const paymentEntries = Object.entries(paymentCounts).map(([key, count]) => ({
    label: PAYMENT_LABELS[key] ?? key,
    count,
    pct: totalOrders > 0 ? Math.round((count / totalOrders) * 100) : 0,
  }));

  // Envíos
  const shippingCounts: Record<string, number> = {};
  for (const order of orders) {
    shippingCounts[order.shippingMethod] =
      (shippingCounts[order.shippingMethod] || 0) + 1;
  }
  const shippingEntries = Object.entries(shippingCounts).map(([key, count]) => ({
    label: SHIPPING_LABELS[key] ?? key,
    count,
    pct: totalOrders > 0 ? Math.round((count / totalOrders) * 100) : 0,
  }));

  // Datos para exportar
  const exportData = {
    period,
    totalRevenue,
    averageTicket,
    totalOrders,
    repeatRate,
    categoryEntries,
    paymentEntries,
    shippingEntries,
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
            Reportes y métricas
          </h1>
          <p className="mt-1 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Rendimiento por categoría, medios de pago y zonas de envío
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ReportsPeriodSelector current={period} />
          <ReportsExportButton data={exportData} />
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          label="Facturación neta"
          value={formatPrice(totalRevenue)}
          icon={<TrendingUp className="h-5 w-5" />}
          iconBg="bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark"
        />
        <KpiCard
          label="Margen bruto"
          value="—"
          hint="Próximamente"
          icon={<BarChart3 className="h-5 w-5" />}
          iconBg="bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark"
        />
        <KpiCard
          label="Tasa de recompra"
          value={`${repeatRate}%`}
          hint={`${repeatCustomers} de ${customersWithOrders} clientes`}
          icon={<Repeat className="h-5 w-5" />}
          iconBg="bg-mimo-lilac-container text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark"
        />
        <KpiCard
          label="Cambios y devoluciones"
          value="—"
          hint="Próximamente"
          icon={<AlertTriangle className="h-5 w-5" />}
          iconBg="bg-mimo-tertiary-container text-mimo-on-tertiary-container dark:bg-mimo-tertiary-container-dark dark:text-mimo-on-tertiary-container-dark"
        />
      </div>

      {/* Ingresos por categoría + Medios de pago */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
        <article className="flex flex-col gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo lg:col-span-7 lg:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <div>
            <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Ingresos por categoría
            </h2>
            <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              Participación sobre el total facturado
            </p>
          </div>

          {categoryEntries.length === 0 ? (
            <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              No hay ventas registradas en este período.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {categoryEntries.map((c, i) => (
                <div key={c.label} className="flex flex-col gap-1.5">
                  <div className="flex justify-between font-body text-body-sm">
                    <span className="text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      {c.label}
                    </span>
                    <span className="font-mono text-mono-sm tabular-nums text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      {formatPrice(c.value)} ({c.pct}%)
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-mimo-surface-container-low dark:bg-mimo-surface-container-low-dark">
                    <div
                      className={`h-full rounded-full ${
                        i % 4 === 0
                          ? "bg-mimo-primary dark:bg-mimo-primary-dark"
                          : i % 4 === 1
                            ? "bg-mimo-secondary dark:bg-mimo-secondary-dark"
                            : i % 4 === 2
                              ? "bg-mimo-primary-container dark:bg-mimo-primary-container-dark"
                              : "bg-mimo-tertiary dark:bg-mimo-tertiary-dark"
                      }`}
                      style={{ width: `${c.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="flex flex-col gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo lg:col-span-5 lg:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                Medios de pago
              </h2>
              <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                Distribución de cobros
              </p>
            </div>
            <CreditCard className="h-5 w-5 text-mimo-primary dark:text-mimo-primary-dark" aria-hidden="true" />
          </div>

          {paymentEntries.length === 0 ? (
            <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              No hay pagos registrados.
            </p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {paymentEntries.map((p, i) => (
                <div
                  key={p.label}
                  className="flex items-center justify-between gap-3 rounded-mimo-md bg-mimo-surface-container-low p-3 dark:bg-mimo-surface-container-low-dark"
                >
                  <div className="min-w-0">
                    <p className="font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      {p.label}
                    </p>
                    <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      {p.count} {p.count === 1 ? "pedido" : "pedidos"}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 font-mono text-mono-sm tabular-nums ${
                      i % 3 === 0
                        ? "bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark"
                        : i % 3 === 1
                          ? "bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark"
                          : "bg-mimo-lilac-container text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark"
                    }`}
                  >
                    {p.pct}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </article>
      </div>

      {/* Envíos por método */}
      <article className="flex flex-col gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
            Envíos por método
          </h2>
          <Truck className="h-5 w-5 text-mimo-primary dark:text-mimo-primary-dark" aria-hidden="true" />
        </div>

        {shippingEntries.length === 0 ? (
          <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            No hay envíos registrados.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {shippingEntries.map((s) => (
              <div
                key={s.label}
                className="flex flex-col gap-1 rounded-mimo-md bg-mimo-surface-container-low p-4 dark:bg-mimo-surface-container-low-dark"
              >
                <span className="font-label text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                  {s.label}
                </span>
                <span className="font-headline text-headline-md tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  {s.pct}%
                </span>
                <span className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                  {s.count} {s.count === 1 ? "pedido" : "pedidos"}
                </span>
              </div>
            ))}
          </div>
        )}
      </article>
    </div>
  );
}

function KpiCard({
  label,
  value,
  hint,
  icon,
  iconBg,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ReactNode;
  iconBg: string;
}) {
  return (
    <div className="min-w-0 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo sm:p-5 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            {label}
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
    </div>
  );
}