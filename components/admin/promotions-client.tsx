// components/admin/promotions-client.tsx
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { formatPrice, formatDate } from "@/lib/utils";
import {
  Tag,
  Plus,
  Trash2,
  X,
  MoreVertical,
  Edit,
  Pause,
  Play,
  Copy,
  Percent,
  Ticket,
  TrendingDown,
} from "lucide-react";

type Coupon = {
  id: string;
  code: string;
  type: string;
  value: number;
  minSubtotal: number | null;
  expiresAt: Date | string | null;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
};

type Kpis = {
  activeCount: number;
  scheduledCount: number;
  usesThisMonth: number;
  usesChange: number | null;
  discountAmount: number;
  discountPctOfSales: number;
  totalUsesAllTime: number;
};

function getStatus(c: Coupon) {
  const expired = c.expiresAt ? new Date(c.expiresAt) < new Date() : false;
  if (expired) {
    return {
      label: "Vencido",
      style:
        "bg-mimo-surface-container text-mimo-on-surface-variant dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-variant-dark",
    };
  }
  if (c.active) {
    return {
      label: "Activo",
      style:
        "bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark",
    };
  }
  return {
    label: "Pausado",
    style:
      "bg-mimo-tertiary-container text-mimo-on-tertiary-container dark:bg-mimo-tertiary-container-dark dark:text-mimo-on-tertiary-container-dark",
  };
}

function CouponCode({ code }: { code: string }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-mimo-md bg-mimo-primary-container px-2.5 py-1 font-mono text-mono-sm text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
      <Tag className="h-3 w-3 shrink-0" aria-hidden="true" /> {code}
    </span>
  );
}

function StatusBadge({ coupon }: { coupon: Coupon }) {
  const { label, style } = getStatus(coupon);
  return (
    <span
      className={`whitespace-nowrap rounded-full px-2.5 py-1 font-body text-label-sm ${style}`}
    >
      {label}
    </span>
  );
}

function formatValue(c: Coupon) {
  return c.type === "PERCENT" ? `${c.value}%` : formatPrice(c.value);
}

function randomSuffix(len = 3) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < len; i++) {
    s += chars[Math.floor(Math.random() * chars.length)];
  }
  return s;
}

export function PromotionsClient({
  coupons,
  kpis,
}: {
  coupons: Coupon[];
  kpis: Kpis;
}) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Estado del menú: guardamos el cupón abierto y la posición del botón
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);

  const [code, setCode] = useState("");
  const [type, setType] = useState("PERCENT");
  const [value, setValue] = useState("10");
  const [minSubtotal, setMinSubtotal] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

const closeMenu = () => {
  setOpenMenuId(null);
  setMenuPos(null);
};

const openMenu = (c: Coupon, e: React.MouseEvent<HTMLButtonElement>) => {
  e.stopPropagation();
  if (openMenuId === c.id) {
    closeMenu();
    return;
  }
  const rect = e.currentTarget.getBoundingClientRect();
  const menuWidth = 192; // w-48
  const menuHeight = 200; // approx
  const openUp = rect.bottom + menuHeight > window.innerHeight;
  const left = Math.min(
    Math.max(8, rect.right - menuWidth),
    window.innerWidth - menuWidth - 8
  );
  setMenuPos({
    top: openUp ? rect.top - menuHeight - 8 : rect.top - 8,
    left,
  });
  setOpenMenuId(c.id);
};

  // Cerrar menú al hacer click fuera / Escape / scroll / resize
  useEffect(() => {
    if (!openMenuId) return;
    const close = () => {
        setOpenMenuId(null);
        setMenuPos(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("click", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    return () => {
        window.removeEventListener("click", close);
        window.removeEventListener("scroll", close, true);
        window.removeEventListener("resize", close);
        window.removeEventListener("keydown", onKey);
    };
  }, [openMenuId]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setIsModalOpen(false);
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isModalOpen]);

  const resetForm = () => {
    setCode("");
    setType("PERCENT");
    setValue("10");
    setMinSubtotal("");
    setMaxUses("");
    setExpiresAt("");
    setEditingCoupon(null);
  };

  const openNew = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEdit = (c: Coupon) => {
    setEditingCoupon(c);
    setCode(c.code);
    setType(c.type);
    setValue(String(c.value));
    setMinSubtotal(c.minSubtotal ? String(c.minSubtotal) : "");
    setMaxUses(c.maxUses ? String(c.maxUses) : "");
    setExpiresAt(
      c.expiresAt ? new Date(c.expiresAt).toISOString().split("T")[0] : ""
    );
    setIsModalOpen(true);
    closeMenu();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        code: code.trim().toUpperCase(),
        type,
        value: Number(value) || 0,
        minSubtotal: minSubtotal ? Math.round(Number(minSubtotal)) : null,
        maxUses: maxUses ? Number(maxUses) : null,
        expiresAt: expiresAt || null,
      };

      const res = editingCoupon
        ? await fetch(`/api/admin/coupons/${editingCoupon.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/admin/coupons", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Error al guardar el cupón");
      }

      setIsModalOpen(false);
      resetForm();
      router.refresh();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (c: Coupon) => {
    closeMenu();
    try {
      const res = await fetch(`/api/admin/coupons/${c.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !c.active }),
      });
      if (res.ok) router.refresh();
      else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Error al cambiar el estado");
      }
    } catch {
      alert("Error de conexión");
    }
  };

  const handleDelete = async (c: Coupon) => {
    closeMenu();
    if (!confirm(`¿Seguro que querés eliminar el cupón ${c.code}?`)) return;
    try {
      const res = await fetch(`/api/admin/coupons?id=${c.id}`, {
        method: "DELETE",
      });
      if (res.ok) router.refresh();
      else alert("Error al eliminar");
    } catch {
      alert("Error de conexión");
    }
  };

  const handleDuplicate = async (c: Coupon) => {
    closeMenu();
    try {
      // 1) Código: base + sufijo aleatorio
      const base = c.code.replace(/-COPY.*$/i, "").slice(0, 16);
      let lastError: string | null = null;

      for (let attempt = 0; attempt < 6; attempt++) {
        const newCode = `${base}-COPY-${randomSuffix(3)}`.slice(0, 28);

        // 2) Vencimiento: si era futura, la copiamos; si era pasada/nula, la omitimos
        const originalExpires = c.expiresAt ? new Date(c.expiresAt) : null;
        const isFuture =
          originalExpires !== null && originalExpires > new Date();
        const newExpiresAt = isFuture
          ? originalExpires!.toISOString()
          : null;

        const res = await fetch("/api/admin/coupons", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: newCode,
            type: c.type,
            value: c.value,
            minSubtotal: c.minSubtotal,
            maxUses: c.maxUses,
            expiresAt: newExpiresAt,
          }),
        });

        if (res.ok) {
          router.refresh();
          return;
        }

        const err = await res.json().catch(() => ({}));
        lastError = err.error || "Error al duplicar";
        // Si el error NO es "ya existe", no vale la pena reintentar
        if (!/existe/i.test(lastError || "")) break;
      }

      alert(
        lastError
          ? `No se pudo duplicar: ${lastError}`
          : "No se pudo duplicar el cupón"
      );
    } catch {
      alert("Error de conexión");
    }
  };

  return (
    <div className="relative space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
            Promociones y cupones
          </h1>
          <p className="mt-1 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            {kpis.activeCount}{" "}
            {kpis.activeCount === 1 ? "cupón activo" : "cupones activos"} ·{" "}
            {coupons.length} en total
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="mimo-btn-primary h-11 px-5 text-sm"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Nuevo cupón
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-3">
        <KpiCard
          label="Cupones activos"
          value={String(kpis.activeCount)}
          hint={
            kpis.scheduledCount > 0
              ? `${kpis.scheduledCount} programado${kpis.scheduledCount === 1 ? "" : "s"}`
              : undefined
          }
          icon={<Ticket className="h-5 w-5" />}
          iconBg="bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark"
        />
        <KpiCard
          label="Canjes del mes"
          value={String(kpis.usesThisMonth)}
          hint={
            kpis.usesChange !== null
              ? `${kpis.usesChange >= 0 ? "+" : ""}${kpis.usesChange}% vs. mes ant.`
              : undefined
          }
          icon={<Percent className="h-5 w-5" />}
          iconBg="bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark"
        />
        <KpiCard
          label="Descuento otorgado"
          value={formatPrice(kpis.discountAmount)}
          hint={
            kpis.discountPctOfSales > 0
              ? `${kpis.discountPctOfSales}% de las ventas`
              : undefined
          }
          icon={<TrendingDown className="h-5 w-5" />}
          iconBg="bg-mimo-lilac-container text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark"
        />
      </div>

      {coupons.length === 0 ? (
        <div className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest px-6 py-10 text-center font-body text-body-sm text-mimo-on-surface-variant shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-variant-dark">
          No hay cupones creados.
        </div>
      ) : (
        <>
          {/* Mobile cards */}
          <ul className="space-y-3 md:hidden">
            {coupons.map((coupon) => (
              <li
                key={coupon.id}
                className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <CouponCode code={coupon.code} />
                    <StatusBadge coupon={coupon} />
                  </div>
                  <div className="relative">
                    <button
                        type="button"
                        onClick={(e) => openMenu(coupon, e)}
                        aria-label="Acciones del cupón"
                        aria-haspopup="menu"
                        aria-expanded={openMenuId === coupon.id}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-mimo-on-surface-variant hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-variant-dark dark:hover:bg-mimo-surface-container-low-dark"
                    >
                        <MoreVertical className="h-4 w-4" />
                    </button>
                    </div>
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
                  <div>
                    <dt className="font-label text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      Descuento
                    </dt>
                    <dd className="font-headline text-body-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      {formatValue(coupon)}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      Usos
                    </dt>
                    <dd className="font-mono text-mono-sm tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      {coupon.usedCount} / {coupon.maxUses || "∞"}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="font-label text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      Vencimiento
                    </dt>
                    <dd className="font-body text-body-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      {coupon.expiresAt
                        ? formatDate(coupon.expiresAt)
                        : "Sin vencimiento"}
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>

          {/* Desktop table */}
        <div className="hidden overflow-hidden rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest shadow-mimo md:block dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
        <table className="w-full table-fixed text-left">
            <thead>
            <tr>
                <th className="w-[30%] rounded-tl-mimo-lg bg-mimo-primary-container px-3 py-3 font-label text-label-sm text-mimo-on-primary-container lg:px-4 dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
                Código
                </th>
                <th className="w-[12%] bg-mimo-primary-container px-3 py-3 font-label text-label-sm text-mimo-on-primary-container lg:px-4 dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
                Beneficio
                </th>
                <th className="hidden w-[14%] bg-mimo-primary-container px-3 py-3 font-label text-label-sm text-mimo-on-primary-container lg:table-cell lg:px-4 dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
                Compra mínima
                </th>
                <th className="w-[10%] bg-mimo-primary-container px-3 py-3 font-label text-label-sm text-mimo-on-primary-container lg:px-4 dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
                Usos
                </th>
                <th className="w-[16%] bg-mimo-primary-container px-3 py-3 font-label text-label-sm text-mimo-on-primary-container lg:px-4 dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
                Vigencia
                </th>
                <th className="w-[12%] bg-mimo-primary-container px-3 py-3 font-label text-label-sm text-mimo-on-primary-container lg:px-4 dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
                Estado
                </th>
                <th className="w-[8%] rounded-tr-mimo-lg bg-mimo-primary-container px-3 py-3 text-right font-label text-label-sm text-mimo-on-primary-container lg:px-4 dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
                Acciones
                </th>
            </tr>
            </thead>
            <tbody className="divide-y divide-mimo-outline-variant dark:divide-mimo-outline-variant-dark">
            {coupons.map((coupon) => (
                <tr
                key={coupon.id}
                className="hover:bg-mimo-surface-container-low dark:hover:bg-mimo-surface-container-low-dark"
                >
                <td className="px-3 py-3 lg:px-4">
                    <CouponCode code={coupon.code} />
                </td>
                <td className="whitespace-nowrap px-3 py-3 font-body text-body-sm text-mimo-on-surface lg:px-4 dark:text-mimo-on-surface-dark">
                    {formatValue(coupon)}
                </td>
                <td className="hidden whitespace-nowrap px-3 py-3 font-body text-body-sm tabular-nums text-mimo-on-surface lg:table-cell lg:px-4 dark:text-mimo-on-surface-dark">
                    {coupon.minSubtotal
                    ? formatPrice(coupon.minSubtotal)
                    : "Sin mínimo"}
                </td>
                <td className="whitespace-nowrap px-3 py-3 font-mono text-mono-sm tabular-nums text-mimo-on-surface-variant lg:px-4 dark:text-mimo-on-surface-variant-dark">
                    {coupon.usedCount} / {coupon.maxUses || "∞"}
                </td>
                <td className="whitespace-nowrap px-3 py-3 font-body text-body-sm text-mimo-on-surface-variant lg:px-4 dark:text-mimo-on-surface-variant-dark">
                    {coupon.expiresAt
                    ? formatDate(coupon.expiresAt)
                    : "Sin vencimiento"}
                </td>
                <td className="px-3 py-3 lg:px-4">
                    <StatusBadge coupon={coupon} />
                </td>
                <td className="px-3 py-3 text-right lg:px-4">
                    <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        openMenu(coupon, e);
                    }}
                    aria-label="Acciones del cupón"
                    aria-haspopup="menu"
                    aria-expanded={openMenuId === coupon.id}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-mimo-on-surface-variant hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-variant-dark dark:hover:bg-mimo-surface-container-low-dark"
                    >
                    <MoreVertical className="h-4 w-4" />
                    </button>
                </td>
                </tr>
            ))}
            </tbody>
        </table>
        </div>
        </>
      )}

      {/* Modal crear/editar */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="coupon-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full overflow-y-auto rounded-t-mimo-xl bg-mimo-surface-container-lowest p-5 shadow-xl sm:max-w-md sm:rounded-mimo-xl sm:p-6 dark:border dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="coupon-modal-title"
                className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark"
              >
                {editingCoupon ? "Editar cupón" : "Nuevo cupón"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                aria-label="Cerrar"
                className="rounded-full p-2 text-mimo-on-surface-variant hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-variant-dark dark:hover:bg-mimo-surface-container-low-dark"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  Código
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-mono text-mono-sm uppercase text-mimo-on-surface focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark"
                  placeholder="EJ: VERANO2026"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    Tipo
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-body text-body-md text-mimo-on-surface focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark"
                  >
                    <option value="PERCENT">Porcentaje (%)</option>
                    <option value="FIXED">Monto fijo ($)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    Valor
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-mono text-mono-sm tabular-nums text-mimo-on-surface focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark"
                    placeholder={type === "PERCENT" ? "Ej: 10" : "Ej: 1500"}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  Compra mínima (opcional)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={minSubtotal}
                  onChange={(e) => setMinSubtotal(e.target.value)}
                  className="w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-mono text-mono-sm tabular-nums text-mimo-on-surface focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark"
                  placeholder="Ej: 20000"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    Vencimiento (opcional)
                  </label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-body text-body-md text-mimo-on-surface focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark"
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                    Usos máximos (opcional)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={maxUses}
                    onChange={(e) => setMaxUses(e.target.value)}
                    className="w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-mono text-mono-sm tabular-nums text-mimo-on-surface focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark"
                    placeholder="Vacío = ilimitado"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-6 font-label text-label-lg text-mimo-on-surface hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="mimo-btn-primary h-11 px-6 disabled:opacity-50"
                >
                  {submitting
                    ? "Guardando..."
                    : editingCoupon
                      ? "Guardar cambios"
                      : "Crear cupón"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Menú flotante (fixed) — no lo afecta ningún overflow */}
        {openMenuId && menuPos && (() => {
        const coupon = coupons.find((c) => c.id === openMenuId);
        if (!coupon) return null;
        return (
            <div
            role="menu"
            onClick={(e) => e.stopPropagation()}
            style={{ top: menuPos.top, left: menuPos.left }}
            className="fixed z-[100] w-48 overflow-hidden rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-lowest shadow-xl dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
            >
            <button
                type="button"
                onClick={() => openEdit(coupon)}
                className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left font-body text-body-sm text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
            >
                <Edit className="h-4 w-4" aria-hidden="true" />
                Editar
            </button>

            {!(coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) && (
                <button
                type="button"
                onClick={() => handleToggleActive(coupon)}
                className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left font-body text-body-sm text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
                >
                {coupon.active ? (
                    <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    Pausar
                    </>
                ) : (
                    <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    Activar
                    </>
                )}
                </button>
            )}

            <button
                type="button"
                onClick={() => handleDuplicate(coupon)}
                className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left font-body text-body-sm text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
            >
                <Copy className="h-4 w-4" aria-hidden="true" />
                Duplicar
            </button>

            <div className="border-t border-mimo-outline-variant dark:border-mimo-outline-variant-dark" />

            <button
                type="button"
                onClick={() => handleDelete(coupon)}
                className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left font-body text-body-sm text-mimo-error hover:bg-mimo-error-container dark:text-mimo-error-dark dark:hover:bg-mimo-error-container-dark"
            >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Eliminar
            </button>
            </div>
        );
        })()}
    </div>
  );
}

function KpiCard({
  label,
  value,
  hint,
  icon,
  iconBg,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ReactNode;
  iconBg: string;
}) {
  return (
    <div className="min-w-0 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo sm:p-5 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            {label}
          </p>
          <p className="mt-1 break-words font-headline text-headline-md tabular-nums text-mimo-on-surface sm:mt-2 dark:text-mimo-on-surface-dark">
            {value}
          </p>
          {hint && (
            <p className="mt-1 font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              {hint}
            </p>
          )}
        </div>
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:h-11 sm:w-11 ${iconBg}`}
        >
          {icon}
        </span>
      </div>
    </div>
  );
}
function CouponMenu({
  coupon,
  onEdit,
  onToggle,
  onDuplicate,
  onDelete,
}: {
  coupon: Coupon;
  onEdit: () => void;
  onToggle: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const expired = coupon.expiresAt
    ? new Date(coupon.expiresAt) < new Date()
    : false;

  return (
    <div
      role="menu"
      onClick={(e) => e.stopPropagation()}
      className="absolute right-0 top-full z-30 mt-1 w-48 overflow-hidden rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-lowest shadow-xl dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
    >
      <button
        type="button"
        onClick={onEdit}
        className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left font-body text-body-sm text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
      >
        <Edit className="h-4 w-4" aria-hidden="true" />
        Editar
      </button>

      {!expired && (
        <button
          type="button"
          onClick={onToggle}
          className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left font-body text-body-sm text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
        >
          {coupon.active ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              Pausar
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              Activar
            </>
          )}
        </button>
      )}

      <button
        type="button"
        onClick={onDuplicate}
        className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left font-body text-body-sm text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
      >
        <Copy className="h-4 w-4" aria-hidden="true" />
        Duplicar
      </button>

      <div className="border-t border-mimo-outline-variant dark:border-mimo-outline-variant-dark" />

      <button
        type="button"
        onClick={onDelete}
        className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left font-body text-body-sm text-mimo-error hover:bg-mimo-error-container dark:text-mimo-error-dark dark:hover:bg-mimo-error-container-dark"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
        Eliminar
      </button>
    </div>
  );
}