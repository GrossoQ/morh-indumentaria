// components/admin/clients-list.tsx
"use client";

import { useState, useMemo } from "react";
import { Search, User, Mail, Phone } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";

type Client = {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  createdAt: Date | string;
  ordersCount: number;
  totalSpent: number;
};

function Avatar() {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400">
      <User className="h-5 w-5" />
    </div>
  );
}

export function ClientsList({ clients }: { clients: Client[] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "WITH_ORDERS" | "NO_ORDERS">("ALL");

  const filtered = useMemo(() => {
    let result = clients;

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter((c) => {
        const nameMatch = (c.name || "").toLowerCase().includes(q);
        // Extraer la parte antes del @ del email
        const emailUser = c.email.split("@")[0].toLowerCase();
        const emailMatch = emailUser.includes(q);
        // Teléfono: eliminar espacios, guiones y paréntesis para comparar
        const phoneClean = (c.phone || "").replace(/[\s\-()]/g, "");
        const qClean = q.replace(/[\s\-()]/g, "");
        const phoneMatch = qClean.length > 0 && phoneClean.includes(qClean);
        
        return nameMatch || emailMatch || phoneMatch;
      });
    }

    if (filter === "WITH_ORDERS") {
      result = result.filter((c) => c.ordersCount > 0);
    } else if (filter === "NO_ORDERS") {
      result = result.filter((c) => c.ordersCount === 0);
    }

    return result;
  }, [clients, search, filter]);

  return (
    <div className="space-y-4">
      {/* Buscador y filtro */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, email o teléfono..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as any)}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        >
          <option value="ALL">Todos</option>
          <option value="WITH_ORDERS">Con compras</option>
          <option value="NO_ORDERS">Sin compras</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-10 text-center text-gray-500 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
          No se encontraron clientes con esos filtros.
        </div>
      ) : (
        <>
          {/* Mobile: cards */}
          <ul className="space-y-3 md:hidden">
            {filtered.map((client) => (
              <li
                key={client.id}
                className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="flex items-center gap-3">
                  <Avatar />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-900 dark:text-gray-100">
                      {client.name || "Sin nombre"}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Registro: {formatDate(client.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 space-y-1 text-sm text-gray-500 dark:text-gray-400">
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{client.email}</span>
                  </p>
                  {client.phone && (
                    <p className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 shrink-0" />
                      <a href={`tel:${client.phone}`} className="truncate hover:underline">
                        {client.phone}
                      </a>
                    </p>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {client.ordersCount}
                    </span>{" "}
                    {client.ordersCount === 1 ? "compra" : "compras"}
                  </span>
                  <span className="font-bold text-gray-900 dark:text-gray-100">
                    {formatPrice(client.totalSpent)}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          {/* Desktop: tabla */}
          <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:block dark:border-gray-800 dark:bg-gray-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300">
                  <tr>
                    <th className="px-4 py-4 font-medium lg:px-6">Cliente</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Contacto</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Registro</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Compras</th>
                    <th className="px-4 py-4 font-medium lg:px-6">Total gastado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {filtered.map((client) => (
                    <tr key={client.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-4 py-4 lg:px-6">
                        <div className="flex items-center gap-3">
                          <Avatar />
                          <p className="max-w-[140px] truncate font-medium text-gray-900 lg:max-w-[220px] dark:text-gray-100">
                            {client.name || "Sin nombre"}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-4 lg:px-6">
                        <div className="space-y-1 text-gray-500 dark:text-gray-400">
                          <p className="flex max-w-[180px] items-center gap-1 lg:max-w-[260px]">
                            <Mail className="h-3 w-3 shrink-0" />
                            <span className="truncate">{client.email}</span>
                          </p>
                          {client.phone && (
                            <p className="flex items-center gap-1">
                              <Phone className="h-3 w-3 shrink-0" />
                              <span className="truncate">{client.phone}</span>
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-gray-500 lg:px-6 dark:text-gray-400">
                        {formatDate(client.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-gray-900 lg:px-6 dark:text-gray-100">
                        <span className="font-medium">{client.ordersCount}</span>{" "}
                        {client.ordersCount === 1 ? "orden" : "órdenes"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-bold text-gray-900 lg:px-6 dark:text-gray-100">
                        {formatPrice(client.totalSpent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}