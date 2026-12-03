// app/(shop)/productos/[slug]/page.tsx
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getBundleAvailabilityByProduct } from "@/lib/server/bundles";
import { ProductPurchasePanel } from "@/components/shop/product-purchase-panel";
import { ProductGallery } from "@/components/shop/product-gallery";
import { FaTshirt } from "react-icons/fa";
import { PiPantsFill } from "react-icons/pi";
import { FaHatCowboy } from "react-icons/fa";

export default async function ProductPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      images: { orderBy: { position: "asc" } },
      variants: {
        where: { active: true },
        orderBy: [{ color: "asc" }, { size: "asc" }],
      },
    },
  });

  if (!product) return notFound();

  const allProductsInModel = await prisma.product.findMany({
    where: { modelGroup: product.modelGroup, status: "ACTIVE" },
    include: {
      variants: { where: { active: true } },
    },
  });

  const bundles = await getBundleAvailabilityByProduct(product.id);

  return (
    <div className="container-page py-8">
      {/* Breadcrumbs */}
      <nav className="mb-6 text-sm text-gray-500 dark:text-gray-400">
        Inicio / Productos / <span className="text-gray-900 font-medium dark:text-gray-200">{product.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-2">
        {/* Galería de Imágenes */}
        <ProductGallery 
          images={product.images} 
          productName={product.name} 
        />

        {/* Panel de compra */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{product.name}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-gray-500 dark:text-gray-400">
            {product.garmentType === "JACKET" && <><FaTshirt /> JACKET</>}
            {product.garmentType === "PANTS" && <><PiPantsFill /> PANTS</>}
            {product.garmentType === "CAP" && <><FaHatCowboy /> CAP</>}
            <span className="mx-1">·</span>
            {product.fabric} · {product.gender}
          </p>
          <div className="mt-4 text-gray-600 prose prose-sm dark:text-gray-300 dark:prose-invert">
            <p>{product.description}</p>
          </div>

          <div className="mt-8">
            <ProductPurchasePanel
              product={product as any}
              allProductsInModel={allProductsInModel as any}
              bundles={bundles}
            />
          </div>
        </div>
      </div>
    </div>
  );
}