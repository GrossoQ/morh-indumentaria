// app/admin/clientes/page.tsx
import { prisma } from "@/lib/prisma";
import { ClientsList } from "@/components/admin/clients-list";

// Estados que cuentan como compra concretada
const PAID_STATUSES = ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] as const;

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

  // Buscamos todos los pedidos pagados que coincidan con el userId O con el email
  // (para incluir los pedidos de invitado).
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
    },
  });

  // Armamos un mapa de estadísticas por userId y por email
  const statsByUserId = new Map<string, { count: number; total: number }>();
  const statsByEmail = new Map<string, { count: number; total: number }>();

  for (const order of orders) {
    if (order.userId) {
      const current = statsByUserId.get(order.userId) || { count: 0, total: 0 };
      statsByUserId.set(order.userId, {
        count: current.count + 1,
        total: current.total + order.total,
      });
    }
    if (order.guestEmail) {
      const emailKey = order.guestEmail.toLowerCase();
      const current = statsByEmail.get(emailKey) || { count: 0, total: 0 };
      statsByEmail.set(emailKey, {
        count: current.count + 1,
        total: current.total + order.total,
      });
    }
  }

  // Combinamos las estadísticas por cliente
  const rows = clients.map((c) => {
    const byUser = statsByUserId.get(c.id) || { count: 0, total: 0 };
    const byEmail = statsByEmail.get(c.email.toLowerCase()) || { count: 0, total: 0 };
    return {
      ...c,
      ordersCount: byUser.count + byEmail.count,
      totalSpent: byUser.total + byEmail.total,
    };
  });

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
        <ClientsList clients={rows} />
      )}
    </div>
  );
}