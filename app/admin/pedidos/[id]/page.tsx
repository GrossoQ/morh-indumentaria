// app/admin/pedidos/[id]/page.tsx
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { formatPrice, formatDate } from "@/lib/utils";
import Link from "next/link";
import { ArrowLeft, MapPin, Truck } from "lucide-react";
import { OrderActions } from "@/components/admin/order-actions";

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
  PENDING:
    "bg-mimo-lilac-container text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark",
  PAID: "bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark",
  PREPARING:
    "bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark",
  SHIPPED:
    "bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark",
  DELIVERED:
    "bg-mimo-surface-container text-mimo-on-surface dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-dark",
  CANCELLED:
    "bg-mimo-error-container text-mimo-on-error-container dark:bg-mimo-error-container-dark dark:text-mimo-on-error-container-dark",
  REFUNDED:
    "bg-mimo-surface-container text-mimo-on-surface dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-dark",
};

const SHIPPING_LABELS: Record<string, string> = {
  PICKUP: "Retiro en local",
  CORREO_ARGENTINO: "Correo Argentino",
  ANDREANI: "Andreani",
};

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
    "bg-mimo-surface-container text-mimo-on-surface";
  const statusLabel = STATUS_LABELS[order.status] ?? order.status;
  const shippingLabel =
    SHIPPING_LABELS[order.shippingMethod] ?? order.shippingMethod;

  const customerName =
    order.guestName || order.user?.name || "Invitado";
  const customerEmail =
    order.guestEmail || order.user?.email || "";

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Encabezado */}
      <div>
        <Link
          href="/admin/pedidos"
          className="mb-2 inline-flex items-center gap-1.5 font-label text-label-sm text-mimo-on-surface-variant hover:text-mimo-primary dark:text-mimo-on-surface-variant-dark dark:hover:text-mimo-primary-dark"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver a pedidos
        </Link>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
          <h1 className="break-words font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
            Pedido {order.orderNumber}
          </h1>
          <span className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            {formatDate(order.createdAt)}
          </span>
        </div>
      </div>

      <div className="grid gap-5 sm:gap-6 lg:grid-cols-3">
        {/* Prendas */}
        <div className="min-w-0 lg:col-span-2">
          <div className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
            <h2 className="mb-3 font-headline text-title-lg text-mimo-on-surface sm:mb-4 dark:text-mimo-on-surface-dark">
              Prendas a preparar
            </h2>

            <ul className="divide-y divide-mimo-outline-variant dark:divide-mimo-outline-variant-dark">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <div className="min-w-0">
                    <p className="break-words font-headline text-body-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      {item.productName}
                    </p>
                    <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      Talle:{" "}
                      <span className="font-mono text-mimo-on-surface dark:text-mimo-on-surface-dark">
                        {item.size}
                      </span>{" "}
                      · Color: {item.color}
                    </p>
                    <p className="break-all font-mono text-mono-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      SKU: {item.sku}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-4 sm:block sm:text-right">
                    <p className="font-headline text-title-md tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      {item.quantity} u.
                    </p>
                    <p className="font-body text-body-sm tabular-nums text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      {formatPrice(item.subtotal)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-mimo-outline-variant pt-4 sm:mt-6 dark:border-mimo-outline-variant-dark">
              <span className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                Total pagado
              </span>
              <span className="font-headline text-headline-md tabular-nums text-mimo-primary dark:text-mimo-primary-dark">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>

          {/* Datos de cliente y envío */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
              <h3 className="mb-2 flex items-center gap-1.5 font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                Cliente
              </h3>
              <p className="font-body text-body-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                {customerName}
              </p>
              {customerEmail && (
                <p className="break-all font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                  {customerEmail}
                </p>
              )}
              {order.guestPhone && (
                <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                  {order.guestPhone}
                </p>
              )}
            </div>

            <div className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
              <h3 className="mb-2 flex items-center gap-1.5 font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                <Truck className="h-4 w-4" aria-hidden="true" />
                Envío
              </h3>
              <p className="font-body text-body-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                {shippingLabel}
              </p>
              {order.shippingSnapshot && (
                <p className="mt-1 break-words font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                  {formatShippingSnapshot(order.shippingSnapshot)}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Gestión */}
        <div className="min-w-0">
          <div className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo sm:p-6 lg:sticky lg:top-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
            <h2 className="mb-4 font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Gestión del pedido
            </h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                  Estado actual
                </span>
                <span
                  className={`rounded-full px-3 py-1 font-body text-label-sm ${statusStyle}`}
                >
                  {statusLabel}
                </span>
              </div>

              <OrderActions
                orderId={order.id}
                currentStatus={order.status as any}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatShippingSnapshot(snap: any): string {
  if (!snap || typeof snap !== "object") return "";
  const parts = [
    snap.street && snap.number
      ? `${snap.street} ${snap.number}`
      : snap.street,
    snap.apartment,
    snap.city,
    snap.province,
    snap.postalCode && `CP ${snap.postalCode}`,
  ].filter(Boolean);
  return parts.join(", ");
}