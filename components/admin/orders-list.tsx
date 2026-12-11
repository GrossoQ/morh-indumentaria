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
  PENDING: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  PAID: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  PREPARING: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  SHIPPED: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  DELIVERED: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  CANCELLED: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  REFUNDED: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
  const label = STATUS_LABELS[status] ?? status;
  return (
    <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold sm:px-3 ${style}`}>
      {label}
    </span>
  );
}

export function OrdersList({ orders }: { orders: Order[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  const filteredAndSorted = useMemo(() => {
    let result = orders.filter((order) => {
      const searchLower = search.toLowerCase();
      const matchesSearch =
        order.orderNumber.toLowerCase().includes(searchLower) ||
        (order.guestName || order.user?.name || "").toLowerCase().includes(searchLower) ||
        (order.guestEmail || order.user?.email || "").toLowerCase().includes(searchLower);
      
      const matchesStatus = statusFilter === "ALL" || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    // Ordenamiento por fecha
    result.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [orders, search, statusFilter, sortOrder]);

  return (
    <div className="space-y-4">
      {/* Barra de búsqueda y filtros */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por N° pedido, cliente o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
        </div>
        
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          >
            <option value="ALL">Todos los estados</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>

          <button
            onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:hover:bg-gray-800"
            title={sortOrder === "desc" ? "Más recientes primero" : "Más antiguos primero"}
          >
            <ArrowUpDown className="h-4 w-4 text-gray-500" />
            <span className="hidden sm:inline">
              {sortOrder === "desc" ? "Más recientes" : "Más antiguos"}
            </span>
          </button>
        </div>
      </div>

      {filteredAndSorted.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-10 text-center text-gray-500 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
          No se encontraron pedidos con esos filtros.
        </div>
      ) : (
        <>
          {/* ===== Mobile: cards ===== */}
          <ul className="space-y-3 md:hidden">
            {filteredAndSorted.map((order) => {
              const customerName = order.guestName || order.user?.name || "Invitado";
              const customerEmail = order.guestEmail || order.user?.email || "";

              return (
                <li key={order.id}>
                  <Link
                    href={`/admin/pedidos/${order.id}`}
                    className="block rounded-xl border border-gray-200 bg-white p-4 shadow-sm active:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:active:bg-gray-800/60"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-words font-semibold text-gray-900 dark:text-gray-100">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>

                    <div className="mt-3 min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                        {customerName}
                      </p>
                      {customerEmail && (
                        <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                          {customerEmail}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
                      <span className="font-bold text-gray-900 dark:text-gray-100">
                        {formatPrice(order.total)}
                      </span>
                      <span className="inline-flex items-center text-sm font-medium text-brand-600 dark:text-brand-400">
                        Ver detalle <ChevronRight className="ml-0.5 h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* ===== Desktop: tabla ===== */}
          <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:block dark:border-gray-800 dark:bg-gray-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300">
                  <tr>
                    <th className="px-4 py-4 font-medium lg:px-6">N° Pedido</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Fecha</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Cliente</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Total</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Estado</th>
                    <th className="px-4 py-4 text-right font-medium lg:px-6">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {filteredAndSorted.map((order) => {
                    const customerName = order.guestName || order.user?.name || "Invitado";
                    const customerEmail = order.guestEmail || order.user?.email || "";

                    return (
                      <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <td className="whitespace-nowrap px-4 py-4 font-medium text-gray-900 lg:px-6 dark:text-gray-100">
                          {order.orderNumber}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-gray-500 lg:px-6 dark:text-gray-400">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-4 py-4 lg:px-6">
                          <p className="max-w-[140px] truncate font-medium text-gray-900 lg:max-w-[220px] dark:text-gray-100">
                            {customerName}
                          </p>
                          <p className="max-w-[140px] truncate text-xs text-gray-500 lg:max-w-[220px] dark:text-gray-400">
                            {customerEmail}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 font-bold text-gray-900 lg:px-6 dark:text-gray-100">
                          {formatPrice(order.total)}
                        </td>
                        <td className="px-4 py-4 lg:px-6">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-4 py-4 text-right lg:px-6">
                          <Link
                            href={`/admin/pedidos/${order.id}`}
                            className="whitespace-nowrap font-medium text-brand-600 hover:underline dark:text-brand-400"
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