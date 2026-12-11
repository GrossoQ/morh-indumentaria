// app/admin/configuracion/page.tsx
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";

const labelClass = "text-sm font-medium text-gray-700 dark:text-gray-300";

export default async function AdminSettingsPage() {
  const settings = await prisma.storeSettings.findUnique({
    where: { id: "singleton" },
  });

  return (
    <div className="max-w-2xl space-y-4 sm:space-y-6">
      <h1 className="text-xl font-bold text-gray-900 sm:text-2xl lg:text-3xl dark:text-white">
        Configuración
      </h1>

      <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="border-b border-gray-200 pb-2 text-lg font-bold text-gray-900 dark:border-gray-800 dark:text-white">
          Datos del negocio
        </h2>

        {!settings && (
          <p className="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300">
            Todavía no hay configuración guardada.
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
          <div>
            <label htmlFor="businessName" className={labelClass}>
              Nombre de la tienda
            </label>
            <input
              id="businessName"
              type="text"
              className="input mt-1"
              defaultValue={settings?.businessName ?? ""}
            />
          </div>
          <div>
            <label htmlFor="businessEmail" className={labelClass}>
              Email
            </label>
            <input
              id="businessEmail"
              type="email"
              inputMode="email"
              autoComplete="email"
              className="input mt-1"
              defaultValue={settings?.businessEmail ?? ""}
            />
          </div>
          <div>
            <label htmlFor="whatsappNumber" className={labelClass}>
              WhatsApp
            </label>
            <input
              id="whatsappNumber"
              type="tel"
              inputMode="tel"
              className="input mt-1"
              placeholder="Ej: 5491112345678"
              defaultValue={settings?.whatsappNumber ?? ""}
            />
          </div>
          <div>
            <label htmlFor="transferDiscountPct" className={labelClass}>
              Descuento por transferencia (%)
            </label>
            <input
              id="transferDiscountPct"
              type="number"
              inputMode="decimal"
              min={0}
              max={100}
              className="input mt-1"
              defaultValue={settings?.transferDiscountPct ?? 0}
            />
          </div>
        </div>

        <div className="border-t border-gray-200 pt-4 dark:border-gray-800">
          <Button disabled className="w-full sm:w-auto">
            Guardar cambios
          </Button>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            La edición de configuración estará disponible próximamente.
          </p>
        </div>
      </div>
    </div>
  );
}