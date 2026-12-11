// components/admin/order-actions.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Package, Truck, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type OrderStatus = "PENDING" | "PAID" | "PREPARING" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "REFUNDED";

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pendiente",
  PAID: "Pagado",
  PREPARING: "Preparando",
  SHIPPED: "Enviado",
  DELIVERED: "Entregado",
  CANCELLED: "Cancelado",
  REFUNDED: "Reembolsado",
};

export function OrderActions({ orderId, currentStatus }: { orderId: string; currentStatus: OrderStatus }) {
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
    } catch (e) {
      alert("Error de conexión");
    } finally {
      setLoading(null);
    }
  };

  // Si el pedido ya está entregado o cancelado, no mostramos acciones
  const isFinal = currentStatus === "DELIVERED" || currentStatus === "CANCELLED" || currentStatus === "REFUNDED";

  if (isFinal) {
    return (
      <div className="rounded-lg bg-gray-50 p-4 text-center text-sm text-gray-500 dark:bg-gray-800/50 dark:text-gray-400">
        Este pedido está {STATUS_LABELS[currentStatus].toLowerCase()} y no se puede modificar.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Botón Preparando (si está Pagado) */}
      {currentStatus === "PAID" && (
        <Button
          className="h-11 w-full justify-start dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
          variant="outline"
          onClick={() => updateStatus("PREPARING")}
          disabled={loading === "PREPARING"}
        >
          {loading === "PREPARING" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Package className="mr-2 h-4 w-4" />
          )}
          Marcar como Preparando
        </Button>
      )}

      {/* Botón Enviado (si está Preparando) */}
      {currentStatus === "PREPARING" && (
        <Button
          className="h-11 w-full justify-start dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
          variant="outline"
          onClick={() => updateStatus("SHIPPED")}
          disabled={loading === "SHIPPED"}
        >
          {loading === "SHIPPED" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Truck className="mr-2 h-4 w-4" />
          )}
          Marcar como Enviado
        </Button>
      )}

      {/* Botón Entregado (si está Enviado) */}
      {currentStatus === "SHIPPED" && (
        <Button
          className="h-11 w-full justify-start dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
          variant="outline"
          onClick={() => updateStatus("DELIVERED")}
          disabled={loading === "DELIVERED"}
        >
          {loading === "DELIVERED" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle className="mr-2 h-4 w-4" />
          )}
          Marcar como Entregado
        </Button>
      )}

      {/* Botón Cancelar (si no está Entregado) */}
      <Button
        className="h-11 w-full justify-start text-red-600 hover:text-red-700 dark:border-gray-700 dark:bg-transparent dark:text-red-400 dark:hover:bg-red-950/30"
        variant="outline"
        onClick={() => {
          if (confirm("¿Seguro que querés cancelar este pedido?")) {
            updateStatus("CANCELLED");
          }
        }}
        disabled={loading === "CANCELLED"}
      >
        {loading === "CANCELLED" ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <XCircle className="mr-2 h-4 w-4" />
        )}
        Cancelar Pedido
      </Button>
    </div>
  );
}