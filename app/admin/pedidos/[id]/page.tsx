// app/admin/pedidos/[id]/page.tsx
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { formatPrice, formatDate } from "@/lib/utils";
import Link from "next/link";
import { ArrowLeft, CheckCircle, Package, Truck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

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

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/pedidos" className="inline-flex items-center text-sm text-gray-500 hover:text-brand-600 mb-2 dark:text-gray-400 dark:hover:text-brand-400">
          <ArrowLeft className="mr-1 h-4 w-4" /> Volver a pedidos
        </Link>
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Pedido {order.orderNumber}</h1>
          <span className="text-sm text-gray-500 dark:text-gray-400">{formatDate(order.createdAt)}</span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Prendas a preparar</h2>
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {order.items.map((item) => (
                <li key={item.id} className="py-4 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-gray-100">{item.productName}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Talle: <span className="font-bold text-gray-900 dark:text-gray-100">{item.size}</span> | Color: {item.color}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">SKU: {item.sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900 dark:text-gray-100">{item.quantity} u.</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{formatPrice(item.subtotal)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6 border-t border-gray-200 dark:border-gray-800 pt-4 flex justify-between items-center">
              <span className="text-lg font-bold text-gray-900 dark:text-white">Total Pagado</span>
              <span className="text-2xl font-bold text-brand-700 dark:text-brand-400">{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Gestión del Pedido</h2>
            <div className="space-y-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">Estado actual: <strong className="text-gray-900 dark:text-gray-100">{order.status}</strong></p>
              
              <Button className="w-full justify-start dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:bg-transparent" variant="outline">
                <Package className="mr-2 h-4 w-4" /> Marcar como Preparando
              </Button>
              <Button className="w-full justify-start dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:bg-transparent" variant="outline">
                <Truck className="mr-2 h-4 w-4" /> Marcar como Enviado
              </Button>
              <Button className="w-full justify-start dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:bg-transparent" variant="outline">
                <CheckCircle className="mr-2 h-4 w-4" /> Marcar como Entregado
              </Button>
              <Button className="w-full justify-start text-red-600 hover:text-red-700 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/30 dark:bg-transparent" variant="outline">
                <XCircle className="mr-2 h-4 w-4" /> Cancelar Pedido
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}