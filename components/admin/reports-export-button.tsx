// components/admin/reports-export-button.tsx
"use client";

import { Download } from "lucide-react";
import { formatPrice } from "@/lib/utils";

type ReportData = {
  period: string;
  totalRevenue: number;
  averageTicket: number;
  totalOrders: number;
  repeatRate: number;
  categoryEntries: { label: string; value: number; pct: number }[];
  paymentEntries: { label: string; count: number; pct: number }[];
  shippingEntries: { label: string; count: number; pct: number }[];
};

export function ReportsExportButton({ data }: { data: ReportData }) {
  const handleExport = () => {
    const escape = (v: any) => {
      const s = String(v ?? "");
      return `"${s.replace(/"/g, '""')}"`;
    };

    const lines: string[] = [];

    // Cabecera
    lines.push("REPORTE DE VENTAS — MORH Indumentaria");
    lines.push(`Período,${data.period}`);
    lines.push("");

    // KPIs
    lines.push("RESUMEN");
    lines.push("Métrica,Valor");
    lines.push(`Facturación neta,${data.totalRevenue}`);
    lines.push(`Ticket promedio,${data.averageTicket}`);
    lines.push(`Órdenes pagadas,${data.totalOrders}`);
    lines.push(`Tasa de recompra,${data.repeatRate}%`);
    lines.push("");

    // Ingresos por categoría
    lines.push("INGRESOS POR CATEGORÍA");
    lines.push("Categoría,Ingresos,Participación");
    data.categoryEntries.forEach((c) => {
      lines.push(`${escape(c.label)},${c.value},${c.pct}%`);
    });
    lines.push("");

    // Medios de pago
    lines.push("MEDIOS DE PAGO");
    lines.push("Método,Pedidos,Participación");
    data.paymentEntries.forEach((p) => {
      lines.push(`${escape(p.label)},${p.count},${p.pct}%`);
    });
    lines.push("");

    // Envíos
    lines.push("ENVÍOS POR MÉTODO");
    lines.push("Método,Pedidos,Participación");
    data.shippingEntries.forEach((s) => {
      lines.push(`${escape(s.label)},${s.count},${s.pct}%`);
    });

    const csv = "\uFEFF" + lines.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reporte-morh-${data.period}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      className="mimo-btn-primary h-11 px-5 text-sm"
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      Exportar resumen
    </button>
  );
}