// app/admin/clientes/page.tsx
import { prisma } from "@/lib/prisma";
import { ClientsList } from "@/components/admin/clients-list";
import { Users, UserCheck, UserX, DollarSign, Building2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { ExportClientsButton } from "@/components/admin/export-clients-button";

const PAID_STATUSES = ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] as const;

// Dominios populares (no cuentan como institución)
const PERSONAL_DOMAINS = [
  "gmail.com",
  "hotmail.com",
  "outlook.com",
  "yahoo.com",
  "yahoo.com.ar",
  "live.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "protonmail.com",
  "proton.me",
  "gmx.com",
];

function isInstitutionEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase() || "";
  if (!domain) return false;
  return !PERSONAL_DOMAINS.includes(domain);
}

export default async function AdminClientsPage() {
  const clients = await prisma.user.findMany({
    where: { role: { notIn: ["ADMIN", "SELLER", "READONLY"] } },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      addresses: {
        select: { city: true, province: true },
        orderBy: { isDefault: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const orders = await prisma.order.findMany({
    where: {
      status: { in: [...PAID_STATUSES] },
      OR: [
        { userId: { in: clients.map((c) => c.id) } },
        { guestEmail: { in: clients.map((c) => c.email) } },
      ],
    },
    select: {
      userId: true,
      guestEmail: true,
      total: true,
      createdAt: true,
    },
  });

  const statsByUserId = new Map<
    string,
    { count: number; total: number; lastDate: Date }
  >();
  const statsByEmail = new Map<
    string,
    { count: number; total: number; lastDate: Date }
  >();

  for (const order of orders) {
    if (order.userId) {
      const cur = statsByUserId.get(order.userId) || {
        count: 0,
        total: 0,
        lastDate: order.createdAt,
      };
      statsByUserId.set(order.userId, {
        count: cur.count + 1,
        total: cur.total + order.total,
        lastDate:
          order.createdAt > cur.lastDate ? order.createdAt : cur.lastDate,
      });
    }
    if (order.guestEmail) {
      const key = order.guestEmail.toLowerCase();
      const cur = statsByEmail.get(key) || {
        count: 0,
        total: 0,
        lastDate: order.createdAt,
      };
      statsByEmail.set(key, {
        count: cur.count + 1,
        total: cur.total + order.total,
        lastDate:
          order.createdAt > cur.lastDate ? order.createdAt : cur.lastDate,
      });
    }
  }

  const rows = clients.map((c) => {
    const byUser = statsByUserId.get(c.id);
    const byEmail = statsByEmail.get(c.email.toLowerCase());
    const count = (byUser?.count ?? 0) + (byEmail?.count ?? 0);
    const totalSpent = (byUser?.total ?? 0) + (byEmail?.total ?? 0);
    const lastDate =
      byUser && byEmail
        ? byUser.lastDate > byEmail.lastDate
          ? byUser.lastDate
          : byEmail.lastDate
        : (byUser?.lastDate ?? byEmail?.lastDate ?? null);

    // Segmento derivado
    const isInstitution = isInstitutionEmail(c.email);
    const segment = isInstitution
      ? "Institución"
      : count >= 3
        ? "Frecuente"
        : count >= 1
          ? "Nuevo"
          : "Sin compras";

    const location = c.addresses[0]
      ? `${c.addresses[0].city}, ${c.addresses[0].province}`
      : null;

    return {
      ...c,
      ordersCount: count,
      totalSpent,
      lastPurchaseAt: lastDate,
      segment,
      location,
    };
  });

  const totalClients = rows.length;
  const withOrders = rows.filter((r) => r.ordersCount > 0);
  const frequent = rows.filter((r) => r.segment === "Frecuente").length;
  const institutions = rows.filter((r) => r.segment === "Institución").length;
  const withoutOrders = totalClients - withOrders.length;
  const avgSpent =
    withOrders.length > 0
      ? Math.round(
          withOrders.reduce((a, r) => a + r.totalSpent, 0) / withOrders.length
        )
      : 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header con botón exportar */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
            Clientes
          </h1>
          <p className="mt-1 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            {totalClients} {totalClients === 1 ? "cliente registrado" : "clientes registrados"}
          </p>
        </div>
        <ExportClientsButton clients={rows} />
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          label="Total de clientes"
          value={String(totalClients)}
          hint={withoutOrders > 0 ? `${withoutOrders} sin compras` : undefined}
          icon={<Users className="h-5 w-5" />}
          iconBg="bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark"
        />
        <KpiCard
          label="Clientes frecuentes"
          value={String(frequent)}
          hint={
            totalClients > 0
              ? `${Math.round((frequent / totalClients) * 100)}% de la base`
              : undefined
          }
          icon={<UserCheck className="h-5 w-5" />}
          iconBg="bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark"
        />
        <KpiCard
          label="Gasto promedio"
          value={formatPrice(avgSpent)}
          hint="Por cliente con compras"
          icon={<DollarSign className="h-5 w-5" />}
          iconBg="bg-mimo-lilac-container text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark"
        />
        <KpiCard
          label="Instituciones"
          value={String(institutions)}
          hint="Compras mayoristas"
          icon={<Building2 className="h-5 w-5" />}
          iconBg="bg-mimo-tertiary-container text-mimo-on-tertiary-container dark:bg-mimo-tertiary-container-dark dark:text-mimo-on-tertiary-container-dark"
        />
      </div>

      {rows.length === 0 ? (
        <div className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest px-6 py-10 text-center font-body text-body-sm text-mimo-on-surface-variant shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-variant-dark">
          No hay clientes registrados todavía.
        </div>
      ) : (
        <ClientsList clients={rows} />
      )}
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