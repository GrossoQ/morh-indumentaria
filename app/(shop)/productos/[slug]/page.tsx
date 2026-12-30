// app/(shop)/productos/[slug]/page.tsx
import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Shirt, Layers, Stethoscope, ShieldCheck, Truck, ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getBundleAvailabilityByProduct } from "@/lib/server/bundles";
import { toTitleCase } from "@/lib/utils";
import { ProductPurchasePanel } from "@/components/shop/product-purchase-panel";
import { ProductGallery } from "@/components/shop/product-gallery";
import { ProductDetailsTabs } from "@/components/shop/product-details-tabs";
import { ProductCard } from "@/components/shop/product-card";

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

// Textos de detalles (hardcodeados por ahora — TODO: mover a campos del producto)
const CARE_TEXT =
  "Apto lavarropas con agua fría o tibia hasta 40°C. No usar lavandina para cuidar los colores pasteles del estampado. Secar a la sombra; prácticamente no requiere planchado.";
const SHIPPING_TEXT =
  "Despachamos en 24 hs hábiles por Correo Argentino, Andreani o moto mensajería en CABA y GBA. Tenés 30 días para cambiar el talle sin costo en tu primer cambio.";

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

  const finalPrice =
    product.salePct && product.salePct > 0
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

  const [allProductsInModel, bundles, relatedProducts] = await Promise.all([
    prisma.product.findMany({
      where: { modelGroup: product.modelGroup, status: "ACTIVE" },
      include: { variants: { where: { active: true } } },
    }),
    getBundleAvailabilityByProduct(product.id),
    // Relacionados: mismos modelGroup distinto, activos, 4 más recientes
    prisma.product.findMany({
      where: {
        status: "ACTIVE",
        id: { not: product.id },
        modelGroup: { not: product.modelGroup },
      },
      take: 4,
      orderBy: { createdAt: "desc" },
      include: {
        images: { take: 1, orderBy: { position: "asc" } },
        variants: {
          select: { color: true, colorHex: true, size: true, stock: true },
        },
      },
    }),
  ]);

  const garment = GARMENT[product.garmentType];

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
              lowPrice:
                product.salePct && product.salePct > 0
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

      {/* ===== Breadcrumb (desktop) / Volver (mobile) ===== */}
      <nav
        aria-label="Ruta de navegación"
        className="mb-4 hidden min-w-0 items-center gap-1.5 font-body text-body-sm text-mimo-on-surface-variant sm:mb-6 sm:flex dark:text-mimo-on-surface-variant-dark"
      >
        <Link href="/" className="shrink-0 hover:text-mimo-primary dark:hover:text-mimo-primary-dark">
          Inicio
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href="/productos"
          className="shrink-0 hover:text-mimo-primary dark:hover:text-mimo-primary-dark"
        >
          Productos
        </Link>
        <span aria-hidden="true">/</span>
        <span
          aria-current="page"
          className="min-w-0 truncate font-medium text-mimo-on-surface dark:text-mimo-on-surface-dark"
        >
          {toTitleCase(product.name)}
        </span>
      </nav>

      <Link
        href="/productos"
        className="mb-4 inline-flex items-center gap-1.5 self-start font-label text-body-sm text-mimo-primary sm:hidden dark:text-mimo-primary-dark"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Volver al catálogo
      </Link>

      {/* ===== Grid principal ===== */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
        {/* Galería */}
        <div className="min-w-0 lg:col-span-7">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        {/* Panel de compra */}
        <div className="min-w-0 lg:col-span-5">
          <div className="rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
            <ProductPurchasePanel
              product={product as any}
              allProductsInModel={allProductsInModel as any}
              bundles={bundles}
            />
          </div>

          {/* Confianza */}
          <ul className="mt-4 space-y-3 rounded-mimo-lg border border-mimo-outline-variant p-4 font-body text-body-sm text-mimo-on-surface-variant dark:border-mimo-outline-variant-dark dark:text-mimo-on-surface-variant-dark">
            <li className="flex items-start gap-3">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-mimo-primary dark:text-mimo-primary-dark"
                aria-hidden="true"
              />
              <span>Pagá de forma segura con Mercado Pago.</span>
            </li>
            <li className="flex items-start gap-3">
              <Truck
                className="mt-0.5 h-5 w-5 shrink-0 text-mimo-primary dark:text-mimo-primary-dark"
                aria-hidden="true"
              />
              <span>Envíos a todo el país o retiro por el local.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* ===== Detalles y cuidados (tabs desktop / acordeón mobile) ===== */}
      <div className="mt-8 sm:mt-12">
        <ProductDetailsTabs
          description={
            product.description ||
            "Confeccionado en microfibra Arciel de alta resistencia pensada para jornadas largas de consultorio y guardia."
          }
          care={CARE_TEXT}
          shipping={SHIPPING_TEXT}
        />
      </div>

      {/* ===== Relacionados ===== */}
      {relatedProducts.length > 0 && (
        <section aria-label="Productos relacionados" className="mt-10 sm:mt-14">
          <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
            <h2 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
              También te puede gustar
            </h2>
            <Link
              href="/productos"
              className="shrink-0 whitespace-nowrap font-label text-label-lg text-mimo-primary hover:underline dark:text-mimo-primary-dark"
            >
              Ver catálogo completo
            </Link>
          </div>

          <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} isNew={false} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}