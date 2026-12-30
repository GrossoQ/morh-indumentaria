// components/admin/returns-client.tsx
"use client";

import { useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { Plus, Truck, X } from "lucide-react";
import { CustomSelect } from "@/components/ui/custom-select";
import { cn } from "@/lib/utils";

type ReturnStatus =
  | "REQUESTED"
  | "IN_TRANSIT"
  | "RECEIVED"
  | "RESOLVED"
  | "REJECTED";

type ReturnReason =
  | "WRONG_SIZE"
  | "OTHER_PATTERN"
  | "REFUND"
  | "DEFECTIVE"
  | "REGRET"
  | "OTHER";

export type ReturnItem = {
  id: string;
  code: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerLocation: string | null;
  itemSummary: string;
  reason: ReturnReason;
  status: ReturnStatus;
  carrier: string;
  trackingCode: string | null;
  notes: string | null;
  adminNotes: string | null;
  labelSentAt: string | null;
  inTransitAt: string | null;
  receivedAt: string | null;
  resolvedAt: string | null;
  createdAt: string;
};

type OrderOption = {
  id: string;
  orderNumber: string;
  customerName: string;
  itemHint: string;
};

const STATUS_META: Record<
  ReturnStatus,
  { label: string; badge: string }
> = {
  REQUESTED: {
    label: "Solicitada",
    badge:
      "bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark",
  },
  IN_TRANSIT: {
    label: "En tránsito",
    badge:
      "bg-mimo-lilac-container text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark",
  },
  RECEIVED: {
    label: "Recibida",
    badge:
      "bg-mimo-tertiary-container text-mimo-on-tertiary-container dark:bg-mimo-tertiary-container-dark dark:text-mimo-on-tertiary-container-dark",
  },
  RESOLVED: {
    label: "Resuelta",
    badge:
      "bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark",
  },
  REJECTED: {
    label: "Rechazada",
    badge:
      "bg-mimo-error-container text-mimo-on-error-container dark:bg-mimo-error-container-dark dark:text-mimo-on-error-container-dark",
  },
};

const REASON_LABELS: Record<ReturnReason, string> = {
  WRONG_SIZE: "Cambio de talle",
  OTHER_PATTERN: "Otro estampado",
  REFUND: "Reembolso",
  DEFECTIVE: "Falla de fábrica",
  REGRET: "Arrepentimiento",
  OTHER: "Otro",
};

const REASON_OPTIONS = (Object.keys(REASON_LABELS) as ReturnReason[]).map(
  (value) => ({ value, label: REASON_LABELS[value] })
);

const FILTER_OPTIONS: { value: "ALL" | ReturnStatus; label: string }[] = [
  { value: "ALL", label: "Todas" },
  { value: "REQUESTED", label: "Solicitada" },
  { value: "IN_TRANSIT", label: "En tránsito" },
  { value: "RECEIVED", label: "Recibida" },
  { value: "RESOLVED", label: "Resuelta" },
];

const NEXT_ACTION: Partial<
  Record<ReturnStatus, { status: ReturnStatus; label: string; toast: string }>
> = {
  REQUESTED: {
    status: "IN_TRANSIT",
    label: "Marcar en tránsito",
    toast: "Devolución marcada en tránsito hacia depósito.",
  },
  IN_TRANSIT: {
    status: "RECEIVED",
    label: "Marcar recibida",
    toast: "Devolución marcada como recibida. Lista para control y despacho.",
  },
  RECEIVED: {
    status: "RESOLVED",
    label: "Marcar resuelta",
    toast: "Devolución marcada como resuelta.",
  },
};

function formatShortDate(iso: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

const inputClass =
  "w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-body text-body-sm text-mimo-on-surface placeholder:text-mimo-on-surface-variant focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark dark:placeholder:text-mimo-on-surface-variant-dark";

export function ReturnsClient({
  initialReturns,
  orders,
}: {
  initialReturns: ReturnItem[];
  orders: OrderOption[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<ReturnItem[]>(initialReturns);
  const [filter, setFilter] = useState<"ALL" | ReturnStatus>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialReturns[0]?.id ?? null
  );
  const [updating, setUpdating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Edición de guía / notas del panel lateral
  const [editingGuide, setEditingGuide] = useState(false);
  const [draftTracking, setDraftTracking] = useState("");
  const [draftNotes, setDraftNotes] = useState("");

  // Animación visual al cambiar de selección / filtro
  const [pulsePanel, setPulsePanel] = useState(false);
  const [pulseList, setPulseList] = useState(false);
  const panelRef = useRef<HTMLElement | null>(null);  

  // Modal de edición
  const [showEdit, setShowEdit] = useState(false);
  const [editItemSummary, setEditItemSummary] = useState("");
  const [editReason, setEditReason] = useState<ReturnReason>("WRONG_SIZE");
  const [editTracking, setEditTracking] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  // Modal de registro manual
  const [showCreate, setShowCreate] = useState(false);
  const [newOrderId, setNewOrderId] = useState(orders[0]?.id ?? "");
  const [newItemSummary, setNewItemSummary] = useState(
    orders[0]?.itemHint ?? ""
  );
  const [newReason, setNewReason] = useState<ReturnReason>("WRONG_SIZE");
  const [newTracking, setNewTracking] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const filtered = useMemo(
    () => (filter === "ALL" ? items : items.filter((r) => r.status === filter)),
    [items, filter]
  );

  const selected = useMemo(
    () => items.find((r) => r.id === selectedId) ?? filtered[0] ?? null,
    [items, filtered, selectedId]
  );

  // KPIs reales desde la DB
  const kpis = useMemo(() => {
    const active = items.filter((r) =>
      ["REQUESTED", "IN_TRANSIT", "RECEIVED"].includes(r.status)
    );
    const pendingApproval = items.filter((r) => r.status === "REQUESTED").length;
    const inTransit = items.filter((r) => r.status === "IN_TRANSIT").length;

    const now = new Date();
    const resolvedThisMonth = items.filter((r) => {
      if (r.status !== "RESOLVED" || !r.resolvedAt) return false;
      const d = new Date(r.resolvedAt);
      return (
        d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      );
    }).length;

    const reasonCounts: Record<string, number> = {};
    items.forEach((r) => {
      reasonCounts[r.reason] = (reasonCounts[r.reason] || 0) + 1;
    });
    const topEntry = Object.entries(reasonCounts).sort((a, b) => b[1] - a[1])[0];
    const topPct =
      topEntry && items.length > 0
        ? Math.round((topEntry[1] / items.length) * 100)
        : 0;
    const topLabel = topEntry
      ? REASON_LABELS[topEntry[0] as ReturnReason]
      : "Sin datos";

    return {
      activeCount: active.length,
      pendingApproval,
      inTransit,
      resolvedThisMonth,
      topPct,
      topLabel,
    };
  }, [items]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4000);
  };

  const handleSelect = (item: ReturnItem) => {
    setSelectedId(item.id);
    setEditingGuide(false);
    setToast(null);

    // Animación de actualización en el panel
    setPulsePanel(true);
    window.setTimeout(() => setPulsePanel(false), 400);

    // En mobile, scrollear al panel de seguimiento
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      // Esperamos al siguiente frame para que el panel ya esté renderizado
      requestAnimationFrame(() => {
        panelRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  };

  const handleFilterChange = (value: "ALL" | ReturnStatus) => {
    setFilter(value);
    setPulseList(true);
    window.setTimeout(() => setPulseList(false), 400);
  };

  const handleAdvanceStatus = async (item: ReturnItem, next: ReturnStatus, successMsg: string) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/returns/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudo actualizar");
      const updated: ReturnItem = json.data;
      setItems((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      showToast(successMsg);
      router.refresh();
    } catch (e: any) {
      showToast(e.message || "Error al actualizar el estado");
    } finally {
      setUpdating(false);
    }
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/returns/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trackingCode: draftTracking.trim() || null,
          adminNotes: draftNotes.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudo guardar");
      const updated: ReturnItem = json.data;
      setItems((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setEditingGuide(false);
      showToast("Datos de seguimiento actualizados.");
      router.refresh();
    } catch (e: any) {
      showToast(e.message || "Error al guardar cambios");
    } finally {
      setUpdating(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError("");
    if (!newOrderId) {
      setCreateError("Seleccioná un pedido.");
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/admin/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: newOrderId,
          itemSummary: newItemSummary.trim(),
          reason: newReason,
          trackingCode: newTracking.trim() || undefined,
          notes: newNotes.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudo registrar el cambio");
      const created: ReturnItem = json.data;
      setItems((prev) => [created, ...prev]);
      setSelectedId(created.id);
      setShowCreate(false);
      setNewTracking("");
      setNewNotes("");
      showToast(`Solicitud #${created.code} registrada.`);
      router.refresh();
    } catch (e: any) {
      setCreateError(e.message || "Error de conexión");
    } finally {
      setCreating(false);
    }
  };

  const openEdit = () => {
    if (!selected) return;
    setEditError("");
    setEditItemSummary(selected.itemSummary);
    setEditReason(selected.reason);
    setEditTracking(selected.trackingCode ?? "");
    setEditNotes(selected.adminNotes ?? "");
    setShowEdit(true);
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setEditError("");
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/admin/returns/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemSummary: editItemSummary.trim(),
          reason: editReason,
          trackingCode: editTracking.trim() || null,
          adminNotes: editNotes.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudo guardar");
      const updated: ReturnItem = json.data;
      setItems((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setShowEdit(false);
      showToast("Devolución actualizada.");
      router.refresh();
    } catch (e: any) {
      setEditError(e.message || "Error al guardar cambios");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    if (
      !confirm(
        `¿Seguro que querés eliminar la solicitud #${selected.code}? Esta acción no se puede deshacer.`
      )
    )
      return;
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/returns/${selected.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudo eliminar");
      setItems((prev) => prev.filter((r) => r.id !== selected.id));
      setSelectedId(null);
      showToast(`Solicitud #${selected.code} eliminada.`);
      router.refresh();
    } catch (e: any) {
      showToast(e.message || "Error al eliminar");
    } finally {
      setUpdating(false);
    }
  };

  const stepIndex = selected
    ? selected.status === "REQUESTED"
      ? 0
      : selected.status === "IN_TRANSIT"
        ? 2
        : selected.status === "RECEIVED"
          ? 3
          : selected.status === "RESOLVED"
            ? 4
            : 0
    : 0;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 sm:gap-6">
      {/* ===== Header ===== */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-mimo-outline-variant pb-4 dark:border-mimo-outline-variant-dark">
        <div>
          <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
            Devoluciones y cambios
          </h1>
          <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            <span className="sm:hidden">
              {kpis.activeCount} solicitudes activas · {kpis.inTransit} en tránsito
            </span>
            <span className="hidden sm:inline">
              Seguimiento de logística inversa, cambios de talle y reembolsos
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCreateError("");
            setShowCreate(true);
          }}
          className="mimo-btn-primary px-5 py-2.5 text-sm"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Registrar cambio</span>
        </button>
      </div>

      {/* ===== KPIs (desktop/tablet) ===== */}
      <section
        aria-label="Indicadores de devoluciones"
        className="hidden grid-cols-2 gap-4 sm:grid xl:grid-cols-4 xl:gap-5"
      >
        <article className="flex flex-col gap-2 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <span className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Solicitudes activas
          </span>
          <p className="font-headline text-headline-md tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
            {kpis.activeCount}
          </p>
          <span className="self-start rounded-full bg-mimo-primary-container px-2.5 py-0.5 font-body text-label-sm text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
            {kpis.pendingApproval} por aprobar
          </span>
        </article>

        <article className="flex flex-col gap-2 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <span className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            En tránsito de vuelta
          </span>
          <p className="font-headline text-headline-md tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
            {kpis.inTransit}
          </p>
          <span className="self-start rounded-full bg-mimo-lilac-container px-2.5 py-0.5 font-body text-label-sm text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark">
            Correo Argentino
          </span>
        </article>

        <article className="flex flex-col gap-2 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <span className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Resueltas este mes
          </span>
          <p className="font-headline text-headline-md tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
            {kpis.resolvedThisMonth}
          </p>
          <span className="self-start rounded-full bg-mimo-secondary-container px-2.5 py-0.5 font-body text-label-sm text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark">
            Seguimiento al día
          </span>
        </article>

        <article className="flex flex-col gap-2 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <span className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Motivo principal
          </span>
          <p className="font-headline text-headline-md tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
            {kpis.topPct}%
          </p>
          <span className="self-start rounded-full bg-mimo-surface-container px-2.5 py-0.5 font-body text-label-sm text-mimo-on-surface-variant dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-variant-dark">
            {kpis.topLabel}
          </span>
        </article>
      </section>

      {/* ===== Filtros por estado ===== */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filtrar devoluciones por estado"
      >
        {FILTER_OPTIONS.map((opt) => {
          const active = filter === opt.value;
          const count =
            opt.value === "ALL"
              ? items.length
              : items.filter((r) => r.status === opt.value).length;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleFilterChange(opt.value)}
              className={cn(
                "rounded-full px-4 py-2 font-label text-label-sm transition-all duration-150 active:scale-95",
                active
                  ? "bg-mimo-primary text-mimo-on-primary dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark"
                  : "border border-mimo-outline-variant bg-mimo-surface-container-lowest text-mimo-on-surface hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
              )}
            >
              {opt.value === "ALL" ? `${opt.label} (${count})` : opt.label}
            </button>
          );
        })}
      </div>

      {/* ===== Contenido principal: Mobile cards + Desktop tabla/panel ===== */}
      {items.length === 0 ? (
        <div className="rounded-mimo-lg border border-dashed border-mimo-outline-variant bg-mimo-surface-container-lowest p-10 text-center dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <p className="font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
            Todavía no hay devoluciones ni cambios registrados
          </p>
          <p className="mt-1 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Las solicitudes enviadas desde el Botón de Arrepentimiento aparecerán
            acá automáticamente, o podés registrar una manualmente.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Panel de seguimiento (arriba en mobile, derecha en desktop) */}
          {selected && (
            <aside
              ref={panelRef}
              className={cn(
                "order-1 flex scroll-mt-24 flex-col gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo transition-all duration-300 sm:p-6 lg:order-2 lg:col-span-5 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark",
                pulsePanel ? "opacity-60 scale-[0.99]" : "opacity-100 scale-100"
              )}
            >
              <div className="flex items-start justify-between gap-2 border-b border-mimo-outline-variant pb-4 dark:border-mimo-outline-variant-dark">
                <div className="min-w-0">
                  <span className="font-mono text-mono-sm text-mimo-primary dark:text-mimo-primary-dark">
                    #{selected.code} · {selected.orderNumber}
                  </span>
                  <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    Seguimiento de envío inverso
                  </h2>
                  <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                    {selected.customerName}
                    {selected.customerLocation
                      ? ` · ${selected.customerLocation}`
                      : ""}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 whitespace-nowrap rounded-full px-3 py-1 font-label text-label-sm",
                    STATUS_META[selected.status].badge
                  )}
                >
                  {STATUS_META[selected.status].label}
                </span>
              </div>

              {/* Caja Correo Argentino */}
              <div className="flex items-center justify-between gap-2 rounded-mimo-md bg-mimo-surface-container-low p-3.5 dark:bg-mimo-surface-container-low-dark">
                <div className="min-w-0">
                  <p className="font-label text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                    {selected.carrier} Logística Inversa
                  </p>
                  <p className="truncate font-mono text-mono-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    {selected.trackingCode
                      ? `Guía ${selected.trackingCode}`
                      : "Sin guía cargada"}
                  </p>
                </div>
                <Truck
                  className="h-5 w-5 shrink-0 text-mimo-primary dark:text-mimo-primary-dark"
                  aria-hidden="true"
                />
              </div>

              {/* Timeline 4 pasos */}
              <ol className="ml-2 flex flex-col gap-4 border-l-2 border-mimo-primary-container pl-2 dark:border-mimo-primary-container-dark">
                <li className="relative pl-5">
                  <span className="absolute -left-[9px] top-1 h-3.5 w-3.5 rounded-full bg-mimo-secondary ring-4 ring-mimo-surface-container-lowest dark:bg-mimo-secondary-dark dark:ring-mimo-surface-container-lowest-dark" />
                  <p className="font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    Solicitud recibida
                  </p>
                  <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                    {formatShortDate(selected.createdAt)} ·{" "}
                    {REASON_LABELS[selected.reason]}
                  </p>
                </li>

                <li className="relative pl-5">
                  <span
                    className={cn(
                      "absolute -left-[9px] top-1 h-3.5 w-3.5 rounded-full ring-4 ring-mimo-surface-container-lowest dark:ring-mimo-surface-container-lowest-dark",
                      stepIndex >= 1
                        ? "bg-mimo-secondary dark:bg-mimo-secondary-dark"
                        : "bg-mimo-outline-variant dark:bg-mimo-outline-variant-dark"
                    )}
                  />
                  <p
                    className={cn(
                      "font-headline text-title-md",
                      stepIndex >= 1
                        ? "text-mimo-on-surface dark:text-mimo-on-surface-dark"
                        : "text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
                    )}
                  >
                    Etiqueta Correo Argentino enviada
                  </p>
                  <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                    {selected.labelSentAt
                      ? formatShortDate(selected.labelSentAt)
                      : "Pendiente de envío"}
                  </p>
                </li>

                <li className="relative pl-5">
                  <span
                    className={cn(
                      "absolute -left-[9px] top-1 h-3.5 w-3.5 rounded-full ring-4",
                      stepIndex === 2
                        ? "bg-mimo-primary ring-mimo-primary-container dark:bg-mimo-primary-dark dark:ring-mimo-primary-container-dark"
                        : stepIndex > 2
                          ? "bg-mimo-secondary ring-mimo-surface-container-lowest dark:bg-mimo-secondary-dark dark:ring-mimo-surface-container-lowest-dark"
                          : "bg-mimo-outline-variant ring-mimo-surface-container-lowest dark:bg-mimo-outline-variant-dark dark:ring-mimo-surface-container-lowest-dark"
                    )}
                  />
                  <p
                    className={cn(
                      "font-headline text-title-md",
                      stepIndex === 2
                        ? "text-mimo-primary dark:text-mimo-primary-dark"
                        : stepIndex > 2
                          ? "text-mimo-on-surface dark:text-mimo-on-surface-dark"
                          : "text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
                    )}
                  >
                    En tránsito hacia depósito
                  </p>
                  <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                    {selected.inTransitAt
                      ? formatShortDate(selected.inTransitAt)
                      : "Pendiente de despacho"}
                  </p>
                </li>

                <li className="relative pl-5">
                  <span
                    className={cn(
                      "absolute -left-[9px] top-1 h-3.5 w-3.5 rounded-full ring-4",
                      stepIndex >= 4
                        ? "bg-mimo-secondary ring-mimo-surface-container-lowest dark:bg-mimo-secondary-dark dark:ring-mimo-surface-container-lowest-dark"
                        : stepIndex === 3
                          ? "bg-mimo-primary ring-mimo-primary-container dark:bg-mimo-primary-dark dark:ring-mimo-primary-container-dark"
                          : "bg-mimo-outline-variant ring-mimo-surface-container-lowest dark:bg-mimo-outline-variant-dark dark:ring-mimo-surface-container-lowest-dark"
                    )}
                  />
                  <p
                    className={cn(
                      "font-headline text-title-md",
                      stepIndex >= 3
                        ? "text-mimo-on-surface dark:text-mimo-on-surface-dark"
                        : "text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
                    )}
                  >
                    Control de calidad y resolución
                  </p>
                  <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                    {selected.resolvedAt
                      ? formatShortDate(selected.resolvedAt)
                      : selected.receivedAt
                        ? `Recibida · ${formatShortDate(selected.receivedAt)}`
                        : "Pendiente de recepción"}
                  </p>
                </li>
              </ol>

              {/* Acciones */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                {NEXT_ACTION[selected.status] && (
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => {
                      const action = NEXT_ACTION[selected.status]!;
                      handleAdvanceStatus(selected, action.status, action.toast);
                    }}
                    className="flex-1 rounded-full bg-mimo-primary px-4 py-2.5 font-label text-label-sm text-mimo-on-primary transition-opacity hover:opacity-90 disabled:opacity-50 dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark"
                  >
                    {updating ? "Actualizando..." : NEXT_ACTION[selected.status]!.label}
                  </button>
                )}

                {selected.trackingCode && (
                  <a
                    href={`https://www.correoargentino.com.ar/formularios/e-commerce/seguimiento?numero=${encodeURIComponent(
                      selected.trackingCode
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-full border border-mimo-outline-variant bg-mimo-surface-container-low px-4 py-2.5 font-label text-label-sm text-mimo-on-surface hover:bg-mimo-surface-container dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-dark"
                  >
                    Ver etiqueta
                  </a>
                )}
                  <button
                    type="button"
                    onClick={openEdit}
                    disabled={updating}
                    className="rounded-full border border-mimo-outline-variant bg-mimo-surface-container-low px-4 py-2.5 font-label text-label-sm text-mimo-on-surface hover:bg-mimo-surface-container disabled:opacity-50 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-dark"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={updating}
                    aria-label="Eliminar solicitud"
                    className="rounded-full border border-mimo-error/40 px-4 py-2.5 font-label text-label-sm text-mimo-error hover:bg-mimo-error-container disabled:opacity-50 dark:border-mimo-error-dark/40 dark:text-mimo-error-dark dark:hover:bg-mimo-error-container-dark"
                  >
                    Eliminar
                  </button>
              </div>

              {toast && (
                <p
                  role="status"
                  className="rounded-mimo-md bg-mimo-secondary-container px-3.5 py-2 font-body text-label-sm text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark"
                >
                  {toast}
                </p>
              )}
            </aside>
          )}

          {/* Lista mobile (tarjetas) */}
          <div
            className={cn(
              "order-2 flex flex-col gap-3 transition-opacity duration-200 md:hidden",
              pulseList ? "opacity-40" : "opacity-100"
            )}
          >
            {filtered.map((r) => {
              const isSelected = selected?.id === r.id;
              return (
                <article
                  key={r.id}
                  onClick={() => handleSelect(r)}
                  className={cn(
                    "cursor-pointer rounded-mimo-lg border bg-mimo-surface-container-lowest p-4 shadow-mimo transition-colors dark:bg-mimo-surface-container-lowest-dark",
                    isSelected
                      ? "border-mimo-primary dark:border-mimo-primary-dark"
                      : "border-mimo-outline-variant dark:border-mimo-outline-variant-dark"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      #{r.code}
                    </span>
                    <span
                      className={cn(
                        "whitespace-nowrap rounded-full px-2.5 py-0.5 font-label text-label-sm",
                        STATUS_META[r.status].badge
                      )}
                    >
                      {STATUS_META[r.status].label}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    {r.customerName}
                  </h3>
                  <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                    {r.itemSummary} · {REASON_LABELS[r.reason]}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Tabla desktop/tablet */}
            <div
              className={cn(
                "order-2 hidden overflow-hidden rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest shadow-mimo transition-opacity duration-200 md:block lg:order-1 lg:col-span-7 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark",
                pulseList ? "opacity-40" : "opacity-100"
              )}
            >
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead className="border-b border-mimo-outline-variant bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark">
                  <tr>
                    <th className="px-5 py-3.5 font-label text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      Solicitud
                    </th>
                    <th className="px-5 py-3.5 font-label text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      Cliente y prenda
                    </th>
                    <th className="px-5 py-3.5 font-label text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      Motivo
                    </th>
                    <th className="px-5 py-3.5 font-label text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      Estado
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mimo-outline-variant dark:divide-mimo-outline-variant-dark">
                  {filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-8 text-center font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
                      >
                        No hay devoluciones con ese estado.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((r) => {
                      const isSelected = selected?.id === r.id;
                      return (
                        <tr
                          key={r.id}
                          onClick={() => handleSelect(r)}
                          className={cn(
                            "cursor-pointer transition-colors",
                            isSelected
                              ? "bg-mimo-primary-container/20 dark:bg-mimo-primary-container-dark/20"
                              : "hover:bg-mimo-surface-container-low/60 dark:hover:bg-mimo-surface-container-low-dark/60"
                          )}
                        >
                          <td className="px-5 py-4">
                            <p
                              className={cn(
                                "font-mono text-mono-sm",
                                isSelected
                                  ? "text-mimo-primary dark:text-mimo-primary-dark"
                                  : "text-mimo-on-surface dark:text-mimo-on-surface-dark"
                              )}
                            >
                              #{r.code}
                            </p>
                            <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                              Pedido #{r.orderNumber}
                            </p>
                          </td>
                          <td className="px-5 py-4">
                            <p className="font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                              {r.customerName}
                            </p>
                            <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                              {r.itemSummary}
                            </p>
                          </td>
                          <td className="px-5 py-4 font-body text-body-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                            {REASON_LABELS[r.reason]}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={cn(
                                "whitespace-nowrap rounded-full px-3 py-1 font-label text-label-sm",
                                STATUS_META[r.status].badge
                              )}
                            >
                              {STATUS_META[r.status].label}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* ===== Modal: Registrar cambio ===== */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowCreate(false)}
          />
          <form
            onSubmit={handleCreate}
            className="relative z-10 w-full max-w-md space-y-4 rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-lowest p-6 shadow-xl dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                Registrar cambio o devolución
              </h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                aria-label="Cerrar"
                className="rounded-full p-1.5 text-mimo-on-surface-variant hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-variant-dark"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {orders.length === 0 ? (
              <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                No hay pedidos disponibles para asociar una devolución.
              </p>
            ) : (
              <>
                <div>
                  <label className="mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    Pedido
                  </label>
                  <CustomSelect
                    value={newOrderId}
                    onChange={(val) => {
                      setNewOrderId(val);
                      const found = orders.find((o) => o.id === val);
                      if (found) setNewItemSummary(found.itemHint);
                    }}
                    options={orders.map((o) => ({
                      value: o.id,
                      label: `#${o.orderNumber} — ${o.customerName}`,
                    }))}
                    buttonClassName="rounded-mimo-md bg-mimo-surface-container-low py-2.5 dark:bg-mimo-surface-container-low-dark"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    Prenda / detalle
                  </label>
                  <input
                    type="text"
                    required
                    value={newItemSummary}
                    onChange={(e) => setNewItemSummary(e.target.value)}
                    placeholder="Ej: Ambo Nubes Celestes · S → M"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    Motivo
                  </label>
                  <CustomSelect
                    value={newReason}
                    onChange={(v) => setNewReason(v as ReturnReason)}
                    options={REASON_OPTIONS}
                    buttonClassName="rounded-mimo-md bg-mimo-surface-container-low py-2.5 dark:bg-mimo-surface-container-low-dark"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    Guía Correo Argentino (opcional)
                  </label>
                  <input
                    type="text"
                    value={newTracking}
                    onChange={(e) => setNewTracking(e.target.value)}
                    placeholder="Ej: AR-992014-88"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    Notas (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    className={inputClass}
                  />
                </div>

                {createError && (
                  <p className="rounded-mimo-md bg-mimo-error-container p-2.5 font-body text-label-sm text-mimo-on-error-container dark:bg-mimo-error-container-dark dark:text-mimo-on-error-container-dark">
                    {createError}
                  </p>
                )}

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={creating}
                    className="mimo-btn-primary flex-1 py-2.5 text-sm disabled:opacity-50"
                  >
                    {creating ? "Registrando..." : "Registrar"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreate(false)}
                    className="rounded-full border border-mimo-outline-variant px-4 py-2.5 font-label text-label-sm text-mimo-on-surface dark:border-mimo-outline-variant-dark dark:text-mimo-on-surface-dark"
                  >
                    Cancelar
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}
        {/* ===== Modal: Editar devolución ===== */}
        {showEdit && selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setShowEdit(false)}
            />
            <form
              onSubmit={handleEdit}
              className="relative z-10 w-full max-w-md space-y-4 rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-lowest p-6 shadow-xl dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  Editar devolución #{selected.code}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowEdit(false)}
                  aria-label="Cerrar"
                  className="rounded-full p-1.5 text-mimo-on-surface-variant hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-variant-dark"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div>
                <label className="mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  Prenda / detalle
                </label>
                <input
                  type="text"
                  required
                  value={editItemSummary}
                  onChange={(e) => setEditItemSummary(e.target.value)}
                  placeholder="Ej: Ambo Nubes Celestes · S → M"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  Motivo
                </label>
                <CustomSelect
                  value={editReason}
                  onChange={(v) => setEditReason(v as ReturnReason)}
                  options={REASON_OPTIONS}
                  buttonClassName="rounded-mimo-md bg-mimo-surface-container-low py-2.5 dark:bg-mimo-surface-container-low-dark"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  Guía Correo Argentino (opcional)
                </label>
                <input
                  type="text"
                  value={editTracking}
                  onChange={(e) => setEditTracking(e.target.value)}
                  placeholder="Ej: AR-992014-88"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  Notas internas (opcional)
                </label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Estado de la prenda, coordinación con cliente..."
                  className={inputClass}
                />
              </div>

              {editError && (
                <p className="rounded-mimo-md bg-mimo-error-container p-2.5 font-body text-label-sm text-mimo-on-error-container dark:bg-mimo-error-container-dark dark:text-mimo-on-error-container-dark">
                  {editError}
                </p>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="mimo-btn-primary flex-1 py-2.5 text-sm disabled:opacity-50"
                >
                  {savingEdit ? "Guardando..." : "Guardar cambios"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEdit(false)}
                  className="rounded-full border border-mimo-outline-variant px-4 py-2.5 font-label text-label-sm text-mimo-on-surface dark:border-mimo-outline-variant-dark dark:text-mimo-on-surface-dark"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}
    </div>
  );
}
