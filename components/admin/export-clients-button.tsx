// components/admin/export-clients-button.tsx
"use client";

import { Download } from "lucide-react";

type ExportClient = {
  name: string | null;
  email: string;
  phone: string | null;
  ordersCount: number;
  totalSpent: number;
  segment: string;
  lastPurchaseAt: Date | string | null;
  location: string | null;
};

export function ExportClientsButton({ clients }: { clients: ExportClient[] }) {
  const handleExport = () => {
    const header = [
      "Nombre",
      "Email",
      "Teléfono",
      "Ubicación",
      "Pedidos",
      "Total gastado",
      "Última compra",
      "Segmento",
    ];
    const escape = (v: any) => {
      const s = String(v ?? "");
      return `"${s.replace(/"/g, '""')}"`;
    };
    const lines = [
      header.map(escape).join(","),
      ...clients.map((c) =>
        [
          c.name ?? "",
          c.email,
          c.phone ?? "",
          c.location ?? "",
          c.ordersCount,
          c.totalSpent,
          c.lastPurchaseAt
            ? new Date(c.lastPurchaseAt).toLocaleDateString("es-AR")
            : "",
          c.segment,
        ]
          .map(escape)
          .join(",")
      ),
    ];
    const csv = "\uFEFF" + lines.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `clientes-morh-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      className="inline-flex h-11 items-center gap-2 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-5 font-label text-label-lg text-mimo-on-surface transition-colors hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      Exportar base
    </button>
  );
}