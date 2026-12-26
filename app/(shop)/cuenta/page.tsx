// app/(shop)/cuenta/page.tsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { User, Package, MapPin } from "lucide-react";
import { ProfileEditor } from "@/components/shop/profile-editor";
import { LogoutButton } from "@/components/shop/logout-button";

export default async function AccountPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user?.email || "" },
  });

  if (!user) return redirect("/login");

  const orderCount = await prisma.order.count({
    where: {
      OR: [
        { userId: user.id },
        { guestEmail: user.email },
      ],
    },
  });

  const addressCount = await prisma.address.count({
    where: { userId: user.id },
  });

  if (!user) return redirect("/login");

  return (
    <div className="container-page py-8 sm:py-12 max-w-4xl">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Mi Cuenta
      </h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-3 mb-3">
            <div className="rounded-full bg-brand-100 p-2 dark:bg-brand-900/30">
              <User className="h-5 w-5 text-brand-600 dark:text-brand-400" />
            </div>
            <h2 className="font-bold text-gray-900 dark:text-white">Mis Datos</h2>
          </div>
          <ProfileEditor user={{ name: user.name, email: user.email, phone: user.phone }} />
        </div>

        <Link href="/cuenta/pedidos" className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:border-brand-300 hover:shadow-md dark:border-gray-800 dark:bg-gray-900 dark:hover:border-brand-700">
          <div className="flex items-center gap-3 mb-3">
            <div className="rounded-full bg-surgical-100 p-2 dark:bg-surgical-900/30">
              <Package className="h-5 w-5 text-surgical-600 dark:text-surgical-400" />
            </div>
            <h2 className="font-bold text-gray-900 dark:text-white">Mis Pedidos</h2>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {orderCount} {orderCount === 1 ? "pedido" : "pedidos"} realizados
          </p>
        </Link>

        <Link href="/cuenta/direcciones" className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:border-brand-300 hover:shadow-md dark:border-gray-800 dark:bg-gray-900 dark:hover:border-brand-700">
          <div className="flex items-center gap-3 mb-3">
            <div className="rounded-full bg-accent-100 p-2 dark:bg-accent-900/30">
              <MapPin className="h-5 w-5 text-accent-600 dark:text-accent-400" />
            </div>
            <h2 className="font-bold text-gray-900 dark:text-white">Mis Direcciones</h2>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {addressCount} {addressCount === 1 ? "dirección guardada" : "direcciones guardadas"}
          </p>
        </Link>
      </div>

      <div className="mt-8 flex justify-end">
        <LogoutButton />
      </div>
    </div>
  );
}