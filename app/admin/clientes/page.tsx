// app/admin/clientes/page.tsx
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/utils";
import { User, Mail, Phone } from "lucide-react";

export default async function AdminClientsPage() {
  const clients = await prisma.user.findMany({
    where: { role: { notIn: ["ADMIN", "SELLER", "READONLY"] } },
    include: { orders: { select: { total: true, createdAt: true }, orderBy: { createdAt: "desc" } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Clientes</h1>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden dark:border-gray-800 dark:bg-gray-900">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300">
            <tr>
              <th className="px-6 py-4 font-medium">Cliente</th>
              <th className="px-6 py-4 font-medium">Contacto</th>
              <th className="px-6 py-4 font-medium">Fecha de Registro</th>
              <th className="px-6 py-4 font-medium">Compras</th>
              <th className="px-6 py-4 font-medium">Total Gastado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {clients.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                  No hay clientes registrados todavía.
                </td>
              </tr>
            ) : (
              clients.map((client) => {
                const totalSpent = client.orders.reduce((acc, order) => acc + order.total, 0);
                return (
                  <tr key={client.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400">
                          <User className="h-5 w-5" />
                        </div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">{client.name || "Sin nombre"}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1 text-gray-500 dark:text-gray-400">
                        <p className="flex items-center gap-1"><Mail className="h-3 w-3" /> {client.email}</p>
                        {client.phone && <p className="flex items-center gap-1"><Phone className="h-3 w-3" /> {client.phone}</p>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{formatDate(client.createdAt)}</td>
                    <td className="px-6 py-4 text-gray-900 dark:text-gray-100">
                      <span className="font-medium">{client.orders.length}</span> órdenes
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-900 dark:text-gray-100">
                      {formatPrice(totalSpent)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}