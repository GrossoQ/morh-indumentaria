// app/admin/pedidos/page.tsx
import { prisma } from "@/lib/prisma";
import { OrdersList } from "@/components/admin/orders-list";
import {
  ShoppingCart,
  Clock,
  CreditCard,
  Package,
  Truck,
  CheckCircle2,
} from "lucide-react";

export default async function AdminOrdersPage() {
  const [orders, counts] = await Promise.all([
    prisma.order.findMany({
      select: {
        id: true,
        orderNumber: true,
        createdAt: true,
        total: true,
        status: true,
        guestName: true,
        guestEmail: true,
        shippingMethod: true,
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  const byStatus = Object.fromEntries(
    counts.map((c) => [c.status, c._count._all])
  ) as Record<string, number>;

  const total = orders.length;
  const pending = byStatus.PENDING ?? 0;
  const paid = byStatus.PAID ?? 0;
  const preparing = byStatus.PREPARING ?? 0;
  const shipped = byStatus.SHIPPED ?? 0;
  const delivered = byStatus.DELIVERED ?? 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
          Pedidos
        </h1>
        <p className="mt-1 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
          {total} pedidos en total
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
        <KpiCard
          label="Total"
          value={String(total)}
          icon={<ShoppingCart className="h-4 w-4" />}
          iconBg="bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark"
        />
        <KpiCard
          label="Pendientes"
          value={String(pending)}
          icon={<Clock className="h-4 w-4" />}
          iconBg="bg-mimo-lilac-container text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark"
        />
        <KpiCard
          label="Pagados"
          value={String(paid)}
          icon={<CreditCard className="h-4 w-4" />}
          iconBg="bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark"
        />
        <KpiCard
          label="Preparando"
          value={String(preparing)}
          icon={<Package className="h-4 w-4" />}
          iconBg="bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark"
        />
        <KpiCard
          label="Enviados"
          value={String(shipped)}
          icon={<Truck className="h-4 w-4" />}
          iconBg="bg-mimo-tertiary-container text-mimo-on-tertiary-container dark:bg-mimo-tertiary-container-dark dark:text-mimo-on-tertiary-container-dark"
        />
        <KpiCard
          label="Entregados"
          value={String(delivered)}
          icon={<CheckCircle2 className="h-4 w-4" />}
          iconBg="bg-mimo-surface-container text-mimo-on-surface dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-dark"
        />
      </div>

      <OrdersList orders={orders} />
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon,
  iconBg,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  iconBg: string;
}) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-2 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-3 shadow-mimo sm:p-4 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
      <div className="min-w-0">
        <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
          {label}
        </p>
        <p className="mt-0.5 font-headline text-title-lg tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
          {value}
        </p>
      </div>
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9 ${iconBg}`}
      >
        {icon}
      </span>
    </div>
  );
}