// app/admin/pedidos/[id]/page.tsx
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { formatPrice, formatDate } from "@/lib/utils";
import Link from "next/link";
import { ArrowLeft, CheckCircle, Package, Truck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  PAID: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  PREPARING: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  SHIPPED: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300",
  DELIVERED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
  CANCELLED: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const actionBtn =
  "h-11 w-full justify-start dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800";

export default async function OrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { items: true, user: true },
  });

  if (!order) return notFound();

  const statusStyle =
    STATUS_STYLES[order.status] ??
    "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Encabezado */}
      <div>
        <Link
          href="/admin/pedidos"
          className="mb-2 inline-flex items-center text-sm text-gray-500 hover:text-brand-600 dark:text-gray-400 dark:hover:text-brand-400"
        >
          <ArrowLeft className="mr-1 h-4 w-4" /> Volver a pedidos
        </Link>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
          <h1 className="break-words text-xl font-bold text-gray-900 sm:text-2xl lg:text-3xl dark:text-white">
            Pedido {order.orderNumber}
          </h1>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {formatDate(order.createdAt)}
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
        {/* Prendas */}
        <div className="min-w-0 lg:col-span-2">
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="mb-2 text-lg font-bold text-gray-900 sm:mb-4 dark:text-white">
              Prendas a preparar
            </h2>

            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <div className="min-w-0">
                    <p className="break-words font-semibold text-gray-900 dark:text-gray-100">
                      {item.productName}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Talle:{" "}
                      <span className="font-bold text-gray-900 dark:text-gray-100">
                        {item.size}
                      </span>{" "}
                      <span className="mx-1 text-gray-300 dark:text-gray-600">|</span>
                      Color: {item.color}
                    </p>
                    <p className="break-all text-xs text-gray-400 dark:text-gray-500">
                      SKU: {item.sku}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-4 sm:block sm:text-right">
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {item.quantity} u.
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {formatPrice(item.subtotal)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-200 pt-4 sm:mt-6 dark:border-gray-800">
              <span className="text-base font-bold text-gray-900 sm:text-lg dark:text-white">
                Total pagado
              </span>
              <span className="text-xl font-bold text-brand-700 sm:text-2xl dark:text-brand-400">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>
        </div>

        {/* Gestión */}
        <div className="min-w-0">
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6 lg:sticky lg:top-6 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">
              Gestión del pedido
            </h2>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Estado actual
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle}`}
                >
                  {order.status}
                </span>
              </div>

              <Button className={actionBtn} variant="outline">
                <Package className="mr-2 h-4 w-4 shrink-0" /> Marcar como Preparando
              </Button>
              <Button className={actionBtn} variant="outline">
                <Truck className="mr-2 h-4 w-4 shrink-0" /> Marcar como Enviado
              </Button>
              <Button className={actionBtn} variant="outline">
                <CheckCircle className="mr-2 h-4 w-4 shrink-0" /> Marcar como Entregado
              </Button>
              <Button
                className={`${actionBtn} text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/30`}
                variant="outline"
              >
                <XCircle className="mr-2 h-4 w-4 shrink-0" /> Cancelar Pedido
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}