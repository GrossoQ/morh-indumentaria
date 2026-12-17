// app/(shop)/productos/[slug]/page.tsx
import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Shirt, Layers, Stethoscope, ShieldCheck, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getBundleAvailabilityByProduct } from "@/lib/server/bundles";
import { ProductPurchasePanel } from "@/components/shop/product-purchase-panel";
import { ProductGallery } from "@/components/shop/product-gallery";

const GARMENT: Record<string, { label: string; icon: typeof Shirt }> = {
  JACKET: { label: "Chaqueta", icon: Shirt },
  PANTS: { label: "Pantalón", icon: Layers },
  CAP: { label: "Cofia", icon: Stethoscope },
};

const GENDER: Record<string, string> = {
  FEMENINO: "Femenino",
  MASCULINO: "Masculino",
  UNISEX: "Unisex",
};

// cache() evita repetir la consulta entre generateMetadata y la página
const getProduct = cache((slug: string) =>
  prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { position: "asc" } },
      variants: {
        where: { active: true },
        orderBy: [{ color: "asc" }, { size: "asc" }],
      },
    },
  })
);

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await getProduct(params.slug);
  if (!product) return {};

  const description =
    product.description?.slice(0, 155) ||
    `${product.name}: indumentaria sanitaria de MORH Indumentaria.`;
  const image = product.images[0]?.url;
  
  // Calcular precio con descuento si aplica
  const finalPrice = product.salePct && product.salePct > 0
    ? Math.round(product.basePrice * (1 - product.salePct / 100))
    : product.basePrice;

  return {
    title: `${product.name} — $${finalPrice.toLocaleString("es-AR")} | MORH Indumentaria`,
    description,
    openGraph: {
      title: `${product.name} — MORH Indumentaria`,
      description,
      images: image ? [{ url: image, width: 800, height: 800, alt: product.name }] : undefined,
      type: "website",
      locale: "es_AR",
      siteName: "MORH Indumentaria",
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = await getProduct(params.slug);

  if (!product || product.status !== "ACTIVE") return notFound();

  const [allProductsInModel, bundles] = await Promise.all([
    prisma.product.findMany({
      where: { modelGroup: product.modelGroup, status: "ACTIVE" },
      include: { variants: { where: { active: true } } },
    }),
    getBundleAvailabilityByProduct(product.id),
  ]);

  const garment = GARMENT[product.garmentType];
  const GarmentIcon = garment?.icon;

  const meta = [
    garment?.label ?? product.garmentType,
    product.fabric,
    GENDER[product.gender as string] ?? product.gender,
  ].filter(Boolean);

  return (
    <div className="container-page py-4 sm:py-8">
      {/* JSON-LD para SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.description,
            image: product.images.map((img) => img.url),
            sku: product.variants[0]?.sku,
            brand: { "@type": "Brand", name: "MORH Indumentaria" },
            offers: {
              "@type": "AggregateOffer",
              priceCurrency: "ARS",
              lowPrice: product.salePct && product.salePct > 0
                ? Math.round(product.basePrice * (1 - product.salePct / 100))
                : product.basePrice,
              highPrice: product.basePrice,
              offerCount: product.variants.filter((v) => v.stock > 0).length,
              availability: product.variants.some((v) => v.stock > 0)
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
              url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/productos/${product.slug}`,
              seller: { "@type": "Organization", name: "MORH Indumentaria" },
            },
          }),
        }}
      />
      {/* Breadcrumb */}
      <nav
        aria-label="Ruta de navegación"
        className="mb-4 flex min-w-0 items-center gap-1.5 text-xs text-gray-500 sm:mb-6 sm:text-sm dark:text-gray-400"
      >
        <Link href="/" className="shrink-0 hover:text-brand-600 dark:hover:text-brand-400">
          Inicio
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href="/productos"
          className="shrink-0 hover:text-brand-600 dark:hover:text-brand-400"
        >
          Productos
        </Link>
        <span aria-hidden="true">/</span>
        <span
          aria-current="page"
          className="min-w-0 truncate font-medium text-gray-900 dark:text-gray-200"
        >
          {product.name}
        </span>
      </nav>

      <div className="grid gap-6 md:grid-cols-2 md:gap-8 lg:gap-12">
        {/* Galería (fija mientras se scrollea el panel de compra) */}
        <div className="min-w-0 md:sticky md:top-24 md:self-start">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        {/* Información y compra */}
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">
            {product.name}
          </h1>

          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-gray-500 dark:text-gray-400">
            {GarmentIcon && (
              <GarmentIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            {meta.map((item, i) => (
              <span key={i} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true">·</span>}
                {item}
              </span>
            ))}
          </p>

          {product.description && (
            <div className="prose prose-sm mt-3 text-gray-600 sm:mt-4 dark:prose-invert dark:text-gray-300">
              <p className="whitespace-pre-line">{product.description}</p>
            </div>
          )}

          <div className="mt-6 sm:mt-8">
            <ProductPurchasePanel
              product={product as any}
              allProductsInModel={allProductsInModel as any}
              bundles={bundles}
            />
          </div>

          {/* Confianza */}
          <ul className="mt-6 space-y-3 rounded-xl border border-gray-200 p-4 text-sm text-gray-600 dark:border-gray-800 dark:text-gray-300">
            <li className="flex items-start gap-3">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400"
                aria-hidden="true"
              />
              <span>Pagá de forma segura con Mercado Pago.</span>
            </li>
            <li className="flex items-start gap-3">
              <Truck
                className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400"
                aria-hidden="true"
              />
              <span>Envíos a todo el país o retiro por el local.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}