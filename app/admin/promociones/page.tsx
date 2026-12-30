// app/admin/promociones/page.tsx
import { prisma } from "@/lib/prisma";
import { PromotionsClient } from "@/components/admin/promotions-client";

export default async function AdminPromotionsPage() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(
    now.getFullYear(),
    now.getMonth(),
    0,
    23,
    59,
    59
  );

  const [
    coupons,
    activeCoupons,
    totalUsesThisMonth,
    totalUsesLastMonth,
    totalUsesAllTime,
    discountThisMonth,
  ] = await Promise.all([
    prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.coupon.count({
      where: {
        active: true,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
    }),
    // Canjes del mes: pedidos con cupón en el mes actual
    prisma.order.count({
      where: {
        couponId: { not: null },
        createdAt: { gte: startOfMonth },
      },
    }),
    // Canjes del mes anterior (para % cambio)
    prisma.order.count({
      where: {
        couponId: { not: null },
        createdAt: { gte: startOfLastMonth, lte: endOfLastMonth },
      },
    }),
    // Total de canjes históricos (suma de usedCount)
    prisma.coupon.aggregate({
      _sum: { usedCount: true },
    }),
    // Descuento otorgado en el mes (suma de Order.discount con cupón)
    prisma.order.aggregate({
      where: {
        couponId: { not: null },
        createdAt: { gte: startOfMonth },
      },
      _sum: { discount: true },
    }),
  ]);

  const usesThisMonth = totalUsesThisMonth;
  const usesChange =
    totalUsesLastMonth > 0
      ? Math.round(
          ((usesThisMonth - totalUsesLastMonth) / totalUsesLastMonth) * 100
        )
      : null;

  // % del descuento sobre las ventas del mes
  const monthTotalSales = await prisma.order.aggregate({
    where: {
      status: { in: ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] },
      createdAt: { gte: startOfMonth },
    },
    _sum: { total: true },
  });
  const totalMonthSales = monthTotalSales._sum.total || 0;
  const discountAmount = discountThisMonth._sum.discount || 0;
  const discountPctOfSales =
    totalMonthSales > 0
      ? Math.round((discountAmount / totalMonthSales) * 100)
      : 0;

  // Programados (activos pero con startsAt futuro — no está en el schema,
  // usamos la lógica de que active=true y expiresAt futuro = activo)
  const scheduledCount = 0; // TODO: agregar startsAt al schema si se quiere

  const kpis = {
    activeCount: activeCoupons,
    scheduledCount,
    usesThisMonth,
    usesChange,
    discountAmount,
    discountPctOfSales,
    totalUsesAllTime: totalUsesAllTime._sum.usedCount || 0,
  };

  return <PromotionsClient coupons={coupons} kpis={kpis} />;
}