// app/admin/configuracion/page.tsx
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";

export default async function AdminSettingsPage() {
  const settings = await prisma.storeSettings.findUnique({ where: { id: "singleton" } });

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Configuración</h1>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-4 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-lg font-bold text-gray-900 border-b pb-2 dark:text-white dark:border-gray-800">Datos del Negocio</h2>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Nombre de la tienda</label>
            <input type="text" className="input mt-1" defaultValue={settings?.businessName} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
            <input type="email" className="input mt-1" defaultValue={settings?.businessEmail} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">WhatsApp</label>
            <input type="text" className="input mt-1" defaultValue={settings?.whatsappNumber} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Descuento por Transferencia (%)</label>
            <input type="number" className="input mt-1" defaultValue={settings?.transferDiscountPct} />
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
          <Button>Guardar Cambios (Deshabilitado)</Button>
          <p className="text-xs text-gray-500 mt-2 dark:text-gray-400">La edición de configuración estará disponible próximamente.</p>
        </div>
      </div>
    </div>
  );
}