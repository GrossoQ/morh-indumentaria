// components/admin/orders-list.tsx
"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ChevronRight, Search, ArrowUpDown } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";

type Order = {
  id: string;
  orderNumber: string;
  createdAt: Date | string;
  total: number;
  status: string;
  guestName: string | null;
  guestEmail: string | null;
  shippingMethod?: string | null;
  user: { name: string | null; email: string } | null;
};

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

const CHIP_FILTERS = [
  { key: "ALL", label: "Todos" },
  { key: "PENDING", label: "Pendientes" },
  { key: "PREPARING", label: "En preparación" },
  { key: "SHIPPED", label: "En camino" },
  { key: "DELIVERED", label: "Entregados" },
] as const;

function StatusBadge({ status }: { status: string }) {
  const style =
    STATUS_STYLES[status] ??
    "bg-mimo-surface-container text-mimo-on-surface dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-dark";
  const label = STATUS_LABELS[status] ?? status;
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 font-body text-label-sm ${style}`}
    >
      {label}
    </span>
  );
}

export function OrdersList({ orders }: { orders: Order[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  const filteredAndSorted = useMemo(() => {
    const result = orders.filter((order) => {
      const searchLower = search.toLowerCase();
      const matchesSearch =
        order.orderNumber.toLowerCase().includes(searchLower) ||
        (order.guestName || order.user?.name || "")
          .toLowerCase()
          .includes(searchLower) ||
        (order.guestEmail || order.user?.email || "")
          .toLowerCase()
          .includes(searchLower);
      const matchesStatus =
        statusFilter === "ALL" || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    result.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [orders, search, statusFilter, sortOrder]);

  return (
    <div className="space-y-4">
      {/* Filtros: búsqueda + sort + chips de estado */}
      <div className="space-y-3">
        {/* Búsqueda + sort */}
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Buscar por N° pedido, cliente o email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest py-2.5 pl-10 pr-4 font-body text-body-sm text-mimo-on-surface focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
            />
          </div>

          <button
            onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-3.5 py-2.5 font-label text-label-sm text-mimo-on-surface hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
            title={
              sortOrder === "desc"
                ? "Más recientes primero"
                : "Más antiguos primero"
            }
          >
            <ArrowUpDown
              className="h-4 w-4 text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
              aria-hidden="true"
            />
            <span>{sortOrder === "desc" ? "Más recientes" : "Más antiguos"}</span>
          </button>
        </div>

        {/* Chips de filtro por estado */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Filtrar por estado"
        >
          {CHIP_FILTERS.map((f) => {
            const count =
              f.key === "ALL"
                ? orders.length
                : orders.filter((o) => o.status === f.key).length;
            const active = statusFilter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setStatusFilter(f.key)}
                aria-pressed={active}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 font-label text-label-sm transition-colors duration-150 ${
                  active
                    ? "bg-mimo-primary text-mimo-on-primary dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark"
                    : "bg-mimo-surface-container-low text-mimo-on-surface hover:bg-mimo-surface-container dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-dark"
                }`}
              >
                {f.label}
                <span
                  className={`font-mono text-mono-sm tabular-nums ${
                    active
                      ? "text-mimo-on-primary/80 dark:text-mimo-on-primary-dark/80"
                      : "text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {filteredAndSorted.length === 0 ? (
        <div className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest px-6 py-10 text-center font-body text-body-sm text-mimo-on-surface-variant shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-variant-dark">
          No se encontraron pedidos con esos filtros.
        </div>
      ) : (
        <>
          {/* ===== Mobile: cards ===== */}
          <ul className="space-y-3 md:hidden">
            {filteredAndSorted.map((order) => {
              const customerName =
                order.guestName || order.user?.name || "Invitado";
              const customerEmail =
                order.guestEmail || order.user?.email || "";
              const shippingLabel = order.shippingMethod
                ? SHIPPING_LABELS[order.shippingMethod] ?? order.shippingMethod
                : null;

              return (
                <li key={order.id}>
                  <Link
                    href={`/admin/pedidos/${order.id}`}
                    className="block rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo active:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:active:bg-mimo-surface-container-low-dark"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-words font-mono text-mono-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                          #{order.orderNumber}
                        </p>
                        <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>

                    <div className="mt-3 min-w-0">
                      <p className="truncate font-headline text-body-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                        {customerName}
                      </p>
                      {customerEmail && (
                        <p className="truncate font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                          {customerEmail}
                        </p>
                      )}
                      {shippingLabel && (
                        <p className="mt-1 font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                          {shippingLabel}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-mimo-outline-variant pt-3 dark:border-mimo-outline-variant-dark">
                      <span className="font-headline text-title-md tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
                        {formatPrice(order.total)}
                      </span>
                      <span className="inline-flex items-center font-label text-label-sm text-mimo-primary dark:text-mimo-primary-dark">
                        Ver detalle
                        <ChevronRight className="ml-0.5 h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* ===== Desktop: tabla ===== */}
          <div className="hidden overflow-hidden rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest shadow-mimo md:block dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
                  <tr>
                    <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                      N° Pedido
                    </th>
                    <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                      Fecha
                    </th>
                    <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                      Cliente
                    </th>
                    <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                      Envío
                    </th>
                    <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                      Total
                    </th>
                    <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                      Estado
                    </th>
                    <th className="px-4 py-3.5 text-right font-label text-label-lg lg:px-6">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mimo-outline-variant dark:divide-mimo-outline-variant-dark">
                  {filteredAndSorted.map((order) => {
                    const customerName =
                      order.guestName || order.user?.name || "Invitado";
                    const customerEmail =
                      order.guestEmail || order.user?.email || "";
                    const shippingLabel = order.shippingMethod
                      ? SHIPPING_LABELS[order.shippingMethod] ??
                        order.shippingMethod
                      : "—";

                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-mimo-surface-container-low dark:hover:bg-mimo-surface-container-low-dark"
                      >
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-mono-sm text-mimo-on-surface lg:px-6 dark:text-mimo-on-surface-dark">
                          #{order.orderNumber}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-body text-body-sm text-mimo-on-surface-variant lg:px-6 dark:text-mimo-on-surface-variant-dark">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-4 py-3.5 lg:px-6">
                          <p className="max-w-[140px] truncate font-headline text-body-md text-mimo-on-surface lg:max-w-[220px] dark:text-mimo-on-surface-dark">
                            {customerName}
                          </p>
                          <p className="max-w-[140px] truncate font-body text-label-sm text-mimo-on-surface-variant lg:max-w-[220px] dark:text-mimo-on-surface-variant-dark">
                            {customerEmail}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-body text-body-sm text-mimo-on-surface-variant lg:px-6 dark:text-mimo-on-surface-variant-dark">
                          {shippingLabel}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-headline text-title-md tabular-nums text-mimo-on-surface lg:px-6 dark:text-mimo-on-surface-dark">
                          {formatPrice(order.total)}
                        </td>
                        <td className="px-4 py-3.5 lg:px-6">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-4 py-3.5 text-right lg:px-6">
                          <Link
                            href={`/admin/pedidos/${order.id}`}
                            className="whitespace-nowrap font-label text-label-sm text-mimo-primary hover:underline dark:text-mimo-primary-dark"
                          >
                            Ver detalle
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}