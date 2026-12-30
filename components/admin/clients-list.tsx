// components/admin/clients-list.tsx
"use client";

import { useState, useMemo } from "react";
import { Search, Mail, Phone, MapPin } from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";

type Client = {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  createdAt: Date | string;
  ordersCount: number;
  totalSpent: number;
  lastPurchaseAt: Date | string | null;
  segment: string;
  location: string | null;
};

const SEGMENT_STYLES: Record<string, string> = {
  Frecuente:
    "bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark",
  Nuevo:
    "bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark",
  Institución:
    "bg-mimo-lilac-container text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark",
  "Sin compras":
    "bg-mimo-surface-container text-mimo-on-surface-variant dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-variant-dark",
};

const CHIP_FILTERS = [
  { key: "ALL", label: "Todos" },
  { key: "Frecuente", label: "Frecuentes" },
  { key: "Institución", label: "Instituciones" },
  { key: "Nuevo", label: "Nuevos" },
] as const;

function getInitials(name?: string | null, email?: string): string {
  if (name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  if (email) return email.slice(0, 2).toUpperCase();
  return "?";
}

function Avatar({
  name,
  email,
}: {
  name?: string | null;
  email?: string;
}) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mimo-primary-container font-headline text-title-md text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
      {getInitials(name, email)}
    </div>
  );
}

export function ClientsList({ clients }: { clients: Client[] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("ALL");

  const filtered = useMemo(() => {
    let result = clients;

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter((c) => {
        const nameMatch = (c.name || "").toLowerCase().includes(q);
        const emailUser = c.email.split("@")[0].toLowerCase();
        const emailMatch = emailUser.includes(q);
        const phoneClean = (c.phone || "").replace(/[\s\-()]/g, "");
        const qClean = q.replace(/[\s\-()]/g, "");
        const phoneMatch = qClean.length > 0 && phoneClean.includes(qClean);
        const locMatch = (c.location || "").toLowerCase().includes(q);
        return nameMatch || emailMatch || phoneMatch || locMatch;
      });
    }

    if (filter !== "ALL") {
      result = result.filter((c) => c.segment === filter);
    }

    return result;
  }, [clients, search, filter]);

  return (
    <div className="space-y-4">
      {/* Buscador + chips de filtro */}
      <div className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-3 shadow-mimo sm:p-4 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* Buscador */}
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Buscar por nombre, email, ciudad o teléfono..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border border-mimo-outline-variant bg-mimo-surface-container-low py-2.5 pl-10 pr-4 font-body text-body-sm text-mimo-on-surface focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark"
            />
          </div>

          {/* Chips de filtro */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filtrar por segmento"
          >
            {CHIP_FILTERS.map((f) => {
              const count =
                f.key === "ALL"
                  ? clients.length
                  : clients.filter((c) => c.segment === f.key).length;
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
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
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest px-6 py-10 text-center font-body text-body-sm text-mimo-on-surface-variant shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-variant-dark">
          No se encontraron clientes con esos filtros.
        </div>
      ) : (
        <>
          {/* Mobile: cards */}
          <ul className="space-y-3 md:hidden">
            {filtered.map((client) => (
              <li
                key={client.id}
                className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={client.name} email={client.email} />
                    <div className="min-w-0">
                      <p className="truncate font-headline text-body-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                        {client.name || "Sin nombre"}
                      </p>
                      {client.location && (
                        <p className="flex items-center gap-1 truncate font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                          {client.location}
                        </p>
                      )}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 font-body text-label-sm ${
                      SEGMENT_STYLES[client.segment] ??
                      SEGMENT_STYLES["Sin compras"]
                    }`}
                  >
                    {client.segment}
                  </span>
                </div>

                <div className="mt-3 space-y-1 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{client.email}</span>
                  </p>
                  {client.phone && (
                    <p className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <a
                        href={`tel:${client.phone}`}
                        className="truncate hover:underline"
                      >
                        {client.phone}
                      </a>
                    </p>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-mimo-outline-variant pt-3 font-body text-label-sm dark:border-mimo-outline-variant-dark">
                  <span className="text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                    <span className="font-semibold text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      {client.ordersCount}
                    </span>{" "}
                    {client.ordersCount === 1 ? "compra" : "compras"}
                    {client.lastPurchaseAt && (
                      <span className="ml-2">
                        · {formatDate(client.lastPurchaseAt)}
                      </span>
                    )}
                  </span>
                  <span className="font-headline text-title-md tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    {formatPrice(client.totalSpent)}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          {/* Desktop: tabla */}
          <div className="hidden overflow-hidden rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest shadow-mimo md:block dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
                  <tr>
                    <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                      Cliente
                    </th>
                    <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                      Ubicación
                    </th>
                    <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                      Pedidos
                    </th>
                    <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                      Total comprado
                    </th>
                    <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                      Última compra
                    </th>
                    <th className="px-4 py-3.5 font-label text-label-lg lg:px-6">
                      Segmento
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mimo-outline-variant dark:divide-mimo-outline-variant-dark">
                  {filtered.map((client) => (
                    <tr
                      key={client.id}
                      className="hover:bg-mimo-surface-container-low dark:hover:bg-mimo-surface-container-low-dark"
                    >
                      <td className="px-4 py-3.5 lg:px-6">
                        <div className="flex items-center gap-3">
                          <Avatar name={client.name} email={client.email} />
                          <div className="min-w-0">
                            <p className="max-w-[140px] truncate font-headline text-body-md text-mimo-on-surface lg:max-w-[220px] dark:text-mimo-on-surface-dark">
                              {client.name || "Sin nombre"}
                            </p>
                            <p className="max-w-[140px] truncate font-body text-label-sm text-mimo-on-surface-variant lg:max-w-[220px] dark:text-mimo-on-surface-variant-dark">
                              {client.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-body text-body-sm text-mimo-on-surface lg:px-6 dark:text-mimo-on-surface-dark">
                        {client.location || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-mono-sm tabular-nums text-mimo-on-surface lg:px-6 dark:text-mimo-on-surface-dark">
                        {client.ordersCount}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-headline text-title-md tabular-nums text-mimo-on-surface lg:px-6 dark:text-mimo-on-surface-dark">
                        {formatPrice(client.totalSpent)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-body text-body-sm text-mimo-on-surface-variant lg:px-6 dark:text-mimo-on-surface-variant-dark">
                        {client.lastPurchaseAt
                          ? formatDate(client.lastPurchaseAt)
                          : "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 lg:px-6">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 font-body text-label-sm ${
                            SEGMENT_STYLES[client.segment] ??
                            SEGMENT_STYLES["Sin compras"]
                          }`}
                        >
                          {client.segment}
                        </span>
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