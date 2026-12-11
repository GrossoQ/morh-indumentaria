// app/admin/pedidos/page.tsx
import { prisma } from "@/lib/prisma";
import { OrdersList } from "@/components/admin/orders-list";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    select: {
      id: true,
      orderNumber: true,
      createdAt: true,
      total: true,
      status: true,
      guestName: true,
      guestEmail: true,
      user: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-4 sm:space-y-6">
      <h1 className="text-xl font-bold text-gray-900 sm:text-2xl lg:text-3xl dark:text-white">
        Pedidos
      </h1>

      <OrdersList orders={orders} />
    </div>
  );
}