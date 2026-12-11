// app/admin/clientes/page.tsx
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/utils";
import { User, Mail, Phone } from "lucide-react";

// Estados que cuentan como compra concretada.
// Ajustalos a los nombres de tu enum de Prisma.
const PAID_STATUSES = ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] as const;

function Avatar() {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400">
      <User className="h-5 w-5" />
    </div>
  );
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
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  // Cantidad de compras y total gastado, calculado en la base de datos
  const stats = await prisma.order.groupBy({
    by: ["userId"],
    where: {
      userId: { in: clients.map((c) => c.id) },
      status: { in: [...PAID_STATUSES] },
    },
    _count: { _all: true },
    _sum: { total: true },
  });

  const statsByUser = new Map(
    stats.map((s) => [
      s.userId,
      { count: s._count._all, total: s._sum.total ?? 0 },
    ])
  );

  const rows = clients.map((c) => ({
    ...c,
    ordersCount: statsByUser.get(c.id)?.count ?? 0,
    totalSpent: statsByUser.get(c.id)?.total ?? 0,
  }));

  return (
    <div className="space-y-4 sm:space-y-6">
      <h1 className="text-xl font-bold text-gray-900 sm:text-2xl lg:text-3xl dark:text-white">
        Clientes
      </h1>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-10 text-center text-gray-500 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
          No hay clientes registrados todavía.
        </div>
      ) : (
        <>
          {/* ===== Mobile: cards ===== */}
          <ul className="space-y-3 md:hidden">
            {rows.map((client) => (
              <li
                key={client.id}
                className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="flex items-center gap-3">
                  <Avatar />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-900 dark:text-gray-100">
                      {client.name || "Sin nombre"}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Registro: {formatDate(client.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 space-y-1 text-sm text-gray-500 dark:text-gray-400">
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{client.email}</span>
                  </p>
                  {client.phone && (
                    <p className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 shrink-0" />
                      <a
                        href={`tel:${client.phone}`}
                        className="truncate hover:underline"
                      >
                        {client.phone}
                      </a>
                    </p>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {client.ordersCount}
                    </span>{" "}
                    {client.ordersCount === 1 ? "compra" : "compras"}
                  </span>
                  <span className="font-bold text-gray-900 dark:text-gray-100">
                    {formatPrice(client.totalSpent)}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          {/* ===== Desktop: tabla ===== */}
          <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:block dark:border-gray-800 dark:bg-gray-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300">
                  <tr>
                    <th className="px-4 py-4 font-medium lg:px-6">Cliente</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Contacto</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Registro</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Compras</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Total gastado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {rows.map((client) => (
                    <tr
                      key={client.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <td className="px-4 py-4 lg:px-6">
                        <div className="flex items-center gap-3">
                          <Avatar />
                          <p className="max-w-[140px] truncate font-medium text-gray-900 lg:max-w-[220px] dark:text-gray-100">
                            {client.name || "Sin nombre"}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-4 lg:px-6">
                        <div className="space-y-1 text-gray-500 dark:text-gray-400">
                          <p className="flex max-w-[180px] items-center gap-1 lg:max-w-[260px]">
                            <Mail className="h-3 w-3 shrink-0" />
                            <span className="truncate">{client.email}</span>
                          </p>
                          {client.phone && (
                            <p className="flex items-center gap-1">
                              <Phone className="h-3 w-3 shrink-0" />
                              <span className="truncate">{client.phone}</span>
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-gray-500 lg:px-6 dark:text-gray-400">
                        {formatDate(client.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-gray-900 lg:px-6 dark:text-gray-100">
                        <span className="font-medium">{client.ordersCount}</span>{" "}
                        {client.ordersCount === 1 ? "orden" : "órdenes"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-bold text-gray-900 lg:px-6 dark:text-gray-100">
                        {formatPrice(client.totalSpent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}