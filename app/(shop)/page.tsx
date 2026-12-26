// app/(shop)/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/shop/product-card";

const CATEGORIES = [
  {
    label: "Femenino",
    href: "/productos?genero=FEMENINO",
    color:
      "bg-pink-50 text-pink-700 hover:bg-pink-100 dark:border dark:border-pink-900/50 dark:bg-pink-950/30 dark:text-pink-300 dark:hover:bg-pink-900/50",
  },
  {
    label: "Masculino",
    href: "/productos?genero=MASCULINO",
    color:
      "bg-blue-50 text-blue-700 hover:bg-blue-100 dark:border dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-300 dark:hover:bg-blue-900/50",
  },
  {
    label: "Unisex",
    href: "/productos?genero=UNISEX",
    color:
      "bg-gray-50 text-gray-700 hover:bg-gray-100 dark:border dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-300 dark:hover:bg-gray-800",
  },
  {
    label: "Ver todo",
    href: "/productos",
    color:
      "bg-accent-50 text-accent-700 hover:bg-accent-100 dark:border dark:border-accent-900/50 dark:bg-accent-950/30 dark:text-accent-300 dark:hover:bg-accent-900/50",
  },
];

export default async function HomePage() {
  // Productos destacados: los 4 activos más recientes
  // Obtener los productos más vendidos (según pedidos pagados)
  const paidOrders = await prisma.order.findMany({
    where: { status: "PAID" },
    include: {
      items: {
        include: {
          variant: { select: { productId: true } },
        },
      },
    },
  });

  // Contar unidades vendidas por producto
  const salesByProduct: Record<string, number> = {};
  for (const order of paidOrders) {
    for (const item of order.items) {
      const productId = item.variant?.productId;
      if (productId) {
        salesByProduct[productId] = (salesByProduct[productId] || 0) + item.quantity;
      }
    }
  }

  // Ordenar por cantidad vendida (descendente) y tomar los 4 primeros
  const topProductIds = Object.entries(salesByProduct)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id]) => id);

  // Si hay menos de 4 productos vendidos, completar con los más recientes
  const fallbackIds = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      id: { notIn: topProductIds },
    },
    take: Math.max(0, 4 - topProductIds.length),
    select: { id: true },
    orderBy: { createdAt: "desc" },
  });

  const finalIds = [...topProductIds, ...fallbackIds.map((p) => p.id)];

  const featuredProducts = await prisma.product.findMany({
    where: { id: { in: finalIds } },
    include: {
      images: { take: 1, orderBy: { position: "asc" } },
    },
  });

  // Reordenar según el orden de ventas
  const orderedProducts = finalIds
    .map((id) => featuredProducts.find((p) => p.id === id))
    .filter(Boolean) as typeof featuredProducts;

  return (
    <div className="pb-12 sm:pb-20">
      {/* Hero Banner */}
      <section className="relative bg-brand-50 py-12 sm:py-24 lg:py-32 dark:bg-gray-900">
        <div className="container-page grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 min-[400px]:text-4xl sm:text-5xl lg:text-6xl dark:text-white">
              Indumentaria sanitaria{" "}
              <span className="text-brand-600 dark:text-brand-400">
                de alta calidad
              </span>
            </h1>
            <p className="mt-4 text-base text-gray-600 sm:mt-6 sm:text-lg dark:text-gray-300">
              Ambos médicos, chaquetas y pantalones confeccionados con telas
              antifluido, spandex y arciel. Diseñados para tu confort.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-4">
              <Link href="/productos" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="primary"
                  className="w-full shadow-lg shadow-accent-500/20 transition-all hover:shadow-accent-500/40 sm:w-auto"
                >
                  Ver catálogo
                </Button>
              </Link>
              <Link href="/productos?oferta=true" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full border-gray-300 bg-white/50 backdrop-blur-sm hover:bg-white sm:w-auto dark:border-gray-700 dark:bg-gray-800/50 dark:text-white dark:hover:bg-gray-800"
                >
                  Ver ofertas 🔥
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative hidden aspect-square lg:block">
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-brand-200 to-surgical-200 opacity-50 dark:from-brand-900 dark:to-surgical-900" />
            <div className="absolute inset-0 flex items-center justify-center text-brand-800 dark:text-brand-200">
              <span className="text-2xl font-bold opacity-50">
                Imagen de Portada
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Categorías rápidas */}
      <section className="container-page py-10 sm:py-16">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.label}
              href={cat.href}
              className={`flex h-16 items-center justify-center rounded-xl px-2 text-center text-sm font-bold transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:h-20 sm:text-base ${cat.color}`}
            >
              {cat.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Productos destacados */}
      <section className="container-page">
        <div className="mb-5 flex items-end justify-between gap-3 sm:mb-8 sm:items-center">
          <h2 className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">
            Los más vendidos
          </h2>
          <Link
            href="/productos"
            className="shrink-0 whitespace-nowrap text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            Ver todos →
          </Link>
        </div>

        {orderedProducts.length === 0 ? (
          <p className="rounded-xl border border-gray-200 bg-white px-6 py-10 text-center text-gray-500 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
            Pronto vamos a tener novedades.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:gap-6">
            {orderedProducts.map((product) => (
              <ProductCard key={product.id} product={product} isNew={false} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}