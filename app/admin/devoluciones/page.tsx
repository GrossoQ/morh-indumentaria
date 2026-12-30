// app/admin/devoluciones/page.tsx
import { prisma } from "@/lib/prisma";
import { ReturnsClient } from "@/components/admin/returns-client";

export const dynamic = "force-dynamic";

export default async function AdminReturnsPage() {
  const [returns, orders] = await Promise.all([
    prisma.returnRequest.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        orderNumber: true,
        guestName: true,
        guestEmail: true,
        user: { select: { name: true, email: true } },
        items: {
          take: 1,
          select: { productName: true, size: true },
        },
      },
    }),
  ]);

  const serializedReturns = returns.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
    labelSentAt: r.labelSentAt?.toISOString() ?? null,
    inTransitAt: r.inTransitAt?.toISOString() ?? null,
    receivedAt: r.receivedAt?.toISOString() ?? null,
    resolvedAt: r.resolvedAt?.toISOString() ?? null,
  }));

  const serializedOrders = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.guestName || o.user?.name || "Cliente",
    itemHint: o.items[0]
      ? `${o.items[0].productName} · Talle ${o.items[0].size}`
      : `Pedido ${o.orderNumber}`,
  }));

  return (
    <ReturnsClient
      initialReturns={serializedReturns}
      orders={serializedOrders}
    />
  );
}
