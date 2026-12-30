// app/admin/layout.tsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/admin/sidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) redirect("/login");

  const role = (session.user as any)?.role;
  if (!role || !["ADMIN", "SELLER", "READONLY"].includes(role)) {
    redirect("/cuenta");
  }

  // Badges para el sidebar
  const [lowStock, pendingOrders, activeReturns] = await Promise.all([
    prisma.variant.count({ where: { stock: { lte: 2 } } }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.returnRequest.count({
      where: { status: { in: ["REQUESTED", "IN_TRANSIT", "RECEIVED"] } },
    }),
  ]);

  return (
    <div className="flex min-h-dvh bg-mimo-background dark:bg-mimo-background-dark">
      <Sidebar badges={{ lowStock, pendingOrders, activeReturns }} />
      <main className="min-w-0 flex-1 overflow-x-hidden p-4 pt-20 md:p-8 md:pt-8">
        {children}
      </main>
    </div>
  );
}