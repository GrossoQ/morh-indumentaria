// app/admin/productos/page.tsx
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Plus, Package, CheckCircle2, EyeOff, Percent, DollarSign } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { ProductsTable } from "@/components/admin/products-table";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { variants: { select: { stock: true } } },
    orderBy: { createdAt: "desc" },
  });

  // KPIs reales
  const total = products.length;
  const active = products.filter((p) => p.status === "ACTIVE").length;
  const hidden = products.filter((p) => p.status === "HIDDEN").length;
  const withOffer = products.filter((p) => p.salePct && p.salePct > 0).length;
  const inventoryValue = products.reduce(
    (acc, p) =>
      acc + p.basePrice * p.variants.reduce((s, v) => s + v.stock, 0),
    0
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
            Productos
          </h1>
          <p className="mt-1 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            {total} productos publicados en el catálogo
          </p>
        </div>
        <Link
          href="/admin/productos/nuevo"
          className="mimo-btn-primary h-11 px-5 text-sm"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nuevo producto
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-5">
        <KpiCard
          label="Total"
          value={String(total)}
          icon={<Package className="h-5 w-5" />}
          iconBg="bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark"
        />
        <KpiCard
          label="Activos"
          value={String(active)}
          icon={<CheckCircle2 className="h-5 w-5" />}
          iconBg="bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark"
        />
        <KpiCard
          label="Ocultos"
          value={String(hidden)}
          icon={<EyeOff className="h-5 w-5" />}
          iconBg="bg-mimo-surface-container text-mimo-on-surface dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-dark"
        />
        <KpiCard
          label="Con oferta"
          value={String(withOffer)}
          icon={<Percent className="h-5 w-5" />}
          iconBg="bg-mimo-tertiary-container text-mimo-on-tertiary-container dark:bg-mimo-tertiary-container-dark dark:text-mimo-on-tertiary-container-dark"
        />
        <KpiCard
          label="Valor inventario"
          value={formatPrice(inventoryValue)}
          icon={<DollarSign className="h-5 w-5" />}
          iconBg="bg-mimo-lilac-container text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark"
        />
      </div>

      {/* Tabla */}
      <ProductsTable initialProducts={products} />
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon,
  iconBg,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  iconBg: string;
}) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
      <div className="min-w-0">
        <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
          {label}
        </p>
        <p className="mt-1 break-words font-headline text-title-lg tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
          {value}
        </p>
      </div>
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconBg}`}
      >
        {icon}
      </span>
    </div>
  );
}