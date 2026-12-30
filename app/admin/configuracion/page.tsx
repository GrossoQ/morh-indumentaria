// app/admin/configuracion/page.tsx
import { prisma } from "@/lib/prisma";
import { Store, Truck, CreditCard, Bell } from "lucide-react";

const labelClass =
  "mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark";

const inputClass =
  "w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-body text-body-md text-mimo-on-surface placeholder:text-mimo-on-surface-variant focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark";

export default async function AdminSettingsPage() {
  const settings = await prisma.storeSettings.findUnique({
    where: { id: "singleton" },
  });

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header con botón arriba */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
            Configuración
          </h1>
          <p className="mt-1 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Datos de la tienda, envíos y medios de pago
          </p>
        </div>
        <button
          type="button"
          disabled
          title="La edición estará disponible próximamente"
          className="mimo-btn-primary h-11 px-5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
        >
          Guardar cambios
        </button>
      </div>

      {!settings && (
        <p className="rounded-mimo-md bg-mimo-tertiary-container p-3 font-body text-body-sm text-mimo-on-tertiary-container dark:bg-mimo-tertiary-container-dark dark:text-mimo-on-tertiary-container-dark">
          Todavía no hay configuración guardada.
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
        {/* Datos de la tienda */}
        <section className="flex flex-col gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <div className="flex items-center gap-2.5">
            <Store className="h-5 w-5 text-mimo-primary dark:text-mimo-primary-dark" aria-hidden="true" />
            <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Datos de la tienda
            </h2>
          </div>

          <div>
            <label htmlFor="businessName" className={labelClass}>
              Nombre de la tienda
            </label>
            <input
              id="businessName"
              type="text"
              className={inputClass}
              defaultValue={settings?.businessName ?? ""}
              disabled
            />
          </div>
          <div>
            <label htmlFor="businessEmail" className={labelClass}>
              Email
            </label>
            <input
              id="businessEmail"
              type="email"
              className={inputClass}
              defaultValue={settings?.businessEmail ?? ""}
              disabled
            />
          </div>
          <div>
            <label htmlFor="businessPhone" className={labelClass}>
              Teléfono
            </label>
            <input
              id="businessPhone"
              type="tel"
              className={inputClass}
              defaultValue={settings?.businessPhone ?? ""}
              disabled
            />
          </div>
          <div>
            <label htmlFor="whatsappNumber" className={labelClass}>
              WhatsApp
            </label>
            <input
              id="whatsappNumber"
              type="tel"
              className={`${inputClass} font-mono`}
              defaultValue={settings?.whatsappNumber ?? ""}
              disabled
            />
          </div>
        </section>

        {/* Envíos */}
        <section className="flex flex-col gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <div className="flex items-center gap-2.5">
            <Truck className="h-5 w-5 text-mimo-primary dark:text-mimo-primary-dark" aria-hidden="true" />
            <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Envíos y logística
            </h2>
          </div>

          <div>
            <label htmlFor="freeShippingThreshold" className={labelClass}>
              Envío gratis desde (ARS)
            </label>
            <input
              id="freeShippingThreshold"
              type="text"
              className={`${inputClass} font-mono tabular-nums`}
              defaultValue={
                settings?.freeShippingThreshold
                  ? `$${settings.freeShippingThreshold.toLocaleString("es-AR")}`
                  : ""
              }
              disabled
            />
          </div>
          <div>
            <label htmlFor="pickupAddress" className={labelClass}>
              Dirección de retiro / showroom
            </label>
            <input
              id="pickupAddress"
              type="text"
              className={inputClass}
              defaultValue={settings?.pickupAddress ?? ""}
              disabled
            />
          </div>
        </section>

        {/* Medios de pago */}
        <section className="flex flex-col gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <div className="flex items-center gap-2.5">
            <CreditCard className="h-5 w-5 text-mimo-primary dark:text-mimo-primary-dark" aria-hidden="true" />
            <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Medios de pago
            </h2>
          </div>

          <div>
            <label htmlFor="transferDiscountPct" className={labelClass}>
              Descuento por transferencia (%)
            </label>
            <input
              id="transferDiscountPct"
              type="number"
              className={`${inputClass} font-mono tabular-nums`}
              defaultValue={settings?.transferDiscountPct ?? 0}
              disabled
            />
          </div>
          <div>
            <label htmlFor="defaultInstallments" className={labelClass}>
              Cuotas sin interés por defecto
            </label>
            <input
              id="defaultInstallments"
              type="number"
              className={`${inputClass} font-mono tabular-nums`}
              defaultValue={settings?.defaultInstallments ?? 6}
              disabled
            />
          </div>
        </section>

        {/* Alertas */}
        <section className="flex flex-col gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-mimo-primary dark:text-mimo-primary-dark" aria-hidden="true" />
            <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Alertas y notificaciones
            </h2>
          </div>

          <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            Próximamente vas a poder configurar el umbral de stock bajo y las
            notificaciones acá.
          </p>

          <div className="rounded-mimo-md bg-mimo-surface-container-low p-3 dark:bg-mimo-surface-container-low-dark">
            <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              El umbral de stock bajo se configura actualmente a nivel de cada
              variante (campo <code className="font-mono">minStock</code>).
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}