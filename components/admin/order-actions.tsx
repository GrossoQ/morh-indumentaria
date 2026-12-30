// components/admin/order-actions.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  Package,
  Truck,
  XCircle,
  Loader2,
} from "lucide-react";

type OrderStatus =
  | "PENDING"
  | "PAID"
  | "PREPARING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pendiente",
  PAID: "Pagado",
  PREPARING: "Preparando",
  SHIPPED: "Enviado",
  DELIVERED: "Entregado",
  CANCELLED: "Cancelado",
  REFUNDED: "Reembolsado",
};

const baseBtn =
  "inline-flex h-11 w-full items-center justify-start gap-2 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-4 font-label text-label-lg text-mimo-on-surface transition-colors hover:bg-mimo-surface-container-low disabled:opacity-50 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark";

export function OrderActions({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const updateStatus = async (newStatus: OrderStatus) => {
    setLoading(newStatus);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        router.refresh();
      } else {
        alert("Error al actualizar el estado");
      }
    } catch {
      alert("Error de conexión");
    } finally {
      setLoading(null);
    }
  };

  const isFinal =
    currentStatus === "DELIVERED" ||
    currentStatus === "CANCELLED" ||
    currentStatus === "REFUNDED";

  if (isFinal) {
    return (
      <div className="rounded-mimo-md bg-mimo-surface-container-low p-4 text-center font-body text-body-sm text-mimo-on-surface-variant dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-variant-dark">
        Este pedido está {STATUS_LABELS[currentStatus].toLowerCase()} y no se
        puede modificar.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Preparando (si está Pagado) */}
      {currentStatus === "PAID" && (
        <button
          className={baseBtn}
          onClick={() => updateStatus("PREPARING")}
          disabled={loading === "PREPARING"}
        >
          {loading === "PREPARING" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Package className="h-4 w-4" />
          )}
          Marcar como preparando
        </button>
      )}

      {/* Enviado (si está Preparando) */}
      {currentStatus === "PREPARING" && (
        <button
          className={baseBtn}
          onClick={() => updateStatus("SHIPPED")}
          disabled={loading === "SHIPPED"}
        >
          {loading === "SHIPPED" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Truck className="h-4 w-4" />
          )}
          Marcar como enviado
        </button>
      )}

      {/* Entregado (si está Enviado) */}
      {currentStatus === "SHIPPED" && (
        <button
          className={baseBtn}
          onClick={() => updateStatus("DELIVERED")}
          disabled={loading === "DELIVERED"}
        >
          {loading === "DELIVERED" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle className="h-4 w-4" />
          )}
          Marcar como entregado
        </button>
      )}

      {/* Cancelar (si no está entregado) */}
      <button
        className="inline-flex h-11 w-full items-center justify-start gap-2 rounded-full border border-mimo-error/40 bg-mimo-surface-container-lowest px-4 font-label text-label-lg text-mimo-error transition-colors hover:bg-mimo-error-container disabled:opacity-50 dark:border-mimo-error-dark/40 dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-error-dark dark:hover:bg-mimo-error-container-dark"
        onClick={() => {
          if (confirm("¿Seguro que querés cancelar este pedido?")) {
            updateStatus("CANCELLED");
          }
        }}
        disabled={loading === "CANCELLED"}
      >
        {loading === "CANCELLED" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <XCircle className="h-4 w-4" />
        )}
        Cancelar pedido
      </button>
    </div>
  );
}