// app/(shop)/cuenta/pedidos/page.tsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { formatPrice, formatDate } from "@/lib/utils";
import { Package, RotateCcw, CheckCircle2, Truck } from "lucide-react";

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
  PENDING: "bg-mimo-tertiary-container text-mimo-on-tertiary-container dark:bg-mimo-tertiary-container-dark dark:text-mimo-on-tertiary-container-dark",
  PAID: "bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark",
  PREPARING: "bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark",
  SHIPPED: "bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark",
  DELIVERED: "bg-mimo-surface-container text-mimo-on-surface dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-dark",
  CANCELLED: "bg-mimo-error-container text-mimo-on-error-container dark:bg-mimo-error-container-dark dark:text-mimo-on-error-container-dark",
  REFUNDED: "bg-mimo-surface-container text-mimo-on-surface dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-dark",
};

export default async function MyOrdersPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { email: session.user?.email || "" },
  });
  if (!user) redirect("/login");

  const orders = await prisma.order.findMany({
    where: { OR: [{ userId: user.id }, { guestEmail: user.email }] },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-headline text-headline-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Mis pedidos
        </h2>
        <Link
          href="/productos"
          className="font-label text-label-lg text-mimo-primary hover:underline dark:text-mimo-primary-dark"
        >
          Hacer un nuevo pedido
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-mimo-lg border border-dashed border-mimo-outline-variant p-12 text-center dark:border-mimo-outline-variant-dark">
          <Package className="h-10 w-10 text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark" aria-hidden="true" />
          <p className="font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Todavía no hiciste ningún pedido.
          </p>
          <Link href="/productos" className="mimo-btn-primary">
            Ver productos
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order) => {
            const totalQty = order.items.reduce((acc, i) => acc + i.quantity, 0);
            return (
              <article
                key={order.id}
                className="flex flex-col gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
              >
                {/* Header de la orden */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-mimo-outline-variant pb-3 dark:border-mimo-outline-variant-dark">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-mono text-mono-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      Pedido #{order.orderNumber}
                    </span>
                    <span className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      {formatDate(order.createdAt)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-body text-label-sm ${
                        STATUS_STYLES[order.status] || "bg-mimo-surface-container text-mimo-on-surface"
                      }`}
                    >
                      {order.status === "DELIVERED" && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      {order.status === "SHIPPED" && <Truck className="h-3.5 w-3.5" aria-hidden="true" />}
                      {STATUS_LABELS[order.status] || order.status}
                    </span>
                  </div>
                  <span className="font-headline text-title-lg tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    {formatPrice(order.total)}
                  </span>
                </div>

                {/* Items */}
                <div className="flex flex-col gap-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.productName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                            Sin foto
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 font-headline text-body-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                          {item.productName}
                        </p>
                        <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                          Talle {item.size} · {item.color} · x{item.quantity}
                        </p>
                      </div>
                      <span className="shrink-0 font-headline text-title-md tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
                        {formatPrice(item.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer con acción */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-mimo-outline-variant pt-3 dark:border-mimo-outline-variant-dark">
                  <span className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                    {totalQty} {totalQty === 1 ? "prenda" : "prendas"}
                  </span>
                  <Link
                    href="/productos"
                    className="inline-flex items-center gap-2 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-4 py-2 font-label text-label-sm text-mimo-on-surface transition-colors duration-150 hover:bg-mimo-secondary-container hover:text-mimo-on-secondary-container dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Volver a comprar
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}