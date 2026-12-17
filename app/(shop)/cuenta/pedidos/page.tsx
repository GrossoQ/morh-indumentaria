// app/(shop)/cuenta/pedidos/page.tsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { formatPrice, formatDate } from "@/lib/utils";
import { ArrowLeft, Package } from "lucide-react";

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pendiente",
  PAID: "Pagado",
  PREPARING: "Preparando",
  SHIPPED: "Enviado",
  DELIVERED: "Entregado",
  CANCELLED: "Cancelado",
  REFUNDED: "Reembolsado",
};

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  PAID: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  PREPARING: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  SHIPPED: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  DELIVERED: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  CANCELLED: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  REFUNDED: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

export default async function MyOrdersPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user?.email || "" },
  });

  if (!user) return redirect("/login");

  const orders = await prisma.order.findMany({
    where: {
      OR: [
        { userId: user.id },
        { guestEmail: user.email },
      ],
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container-page py-8 sm:py-12 max-w-4xl">
      <Link
        href="/cuenta"
        className="inline-flex items-center text-sm text-gray-500 hover:text-brand-600 mb-4 dark:text-gray-400 dark:hover:text-brand-400"
      >
        <ArrowLeft className="mr-1 h-4 w-4" /> Volver a mi cuenta
      </Link>

      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Mis Pedidos
      </h1>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-12 text-center dark:border-gray-700">
          <Package className="h-12 w-12 text-gray-300 mx-auto mb-4 dark:text-gray-600" />
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Todavía no hiciste ningún pedido.
          </p>
          <Link href="/productos" className="text-brand-600 hover:underline dark:text-brand-400">
            Ver productos
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <div>
                  <p className="font-bold text-gray-900 dark:text-white">
                    Pedido {order.orderNumber}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLES[order.status] || "bg-gray-100 text-gray-700"}`}>
                  {STATUS_LABELS[order.status] || order.status}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      {item.productName} — Talle {item.size} (x{item.quantity})
                    </span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {formatPrice(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-gray-200 pt-3 dark:border-gray-800">
                <span className="font-bold text-gray-900 dark:text-white">Total</span>
                <span className="font-bold text-brand-700 dark:text-brand-400">
                  {formatPrice(order.total)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}