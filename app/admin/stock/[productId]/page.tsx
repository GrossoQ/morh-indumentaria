// app/admin/stock/[productId]/page.tsx
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { StockMatrix } from "@/components/admin/stock-matrix";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function ProductStockPage({
  params,
}: {
  params: { productId: string };
}) {
  const product = await prisma.product.findUnique({
    where: { id: params.productId },
    include: {
      variants: {
        orderBy: [{ color: "asc" }, { size: "asc" }],
      },
    },
  });

  if (!product) return notFound();

  const totalStock = product.variants.reduce((s, v) => s + v.stock, 0);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <Link
          href="/admin/stock"
          className="mb-2 inline-flex items-center gap-1.5 font-label text-label-sm text-mimo-on-surface-variant hover:text-mimo-primary dark:text-mimo-on-surface-variant-dark dark:hover:text-mimo-primary-dark"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Volver a la lista
        </Link>

        <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
          Matriz de Stock
        </h1>
        <p className="mt-1 font-headline text-title-md text-mimo-primary dark:text-mimo-primary-dark">
          {product.name}
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-mimo-primary-container px-3 py-1 font-body text-label-sm text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
            {product.garmentType === "JACKET" && "Chaqueta"}
            {product.garmentType === "PANTS" && "Pantalón"}
            {product.garmentType === "CAP" && "Cofia"}
          </span>
          <span className="rounded-full bg-mimo-surface-container-low px-3 py-1 font-body text-label-sm text-mimo-on-surface dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark">
            Estilo:{" "}
            {product.gender === "FEMENINO"
              ? "Femenino"
              : product.gender === "MASCULINO"
                ? "Masculino"
                : "Unisex"}
          </span>
          <span className="rounded-full bg-mimo-surface-container-low px-3 py-1 font-body text-label-sm text-mimo-on-surface dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark">
            Tela: {product.fabric}
          </span>
          <span className="rounded-full bg-mimo-secondary-container px-3 py-1 font-body text-label-sm text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark">
            Stock total: {totalStock} uds
          </span>
        </div>
      </div>

      <StockMatrix
        productId={product.id}
        productName={product.name}
        variants={product.variants}
      />
    </div>
  );
}