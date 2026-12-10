// app/(shop)/page.tsx
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/shop/product-card";

export default async function HomePage() {
  // Traemos los productos destacados (los primeros 4 activos)
  const featuredProducts = await prisma.product.findMany({
    where: { status: "ACTIVE" },
    take: 4,
    include: {
      images: { take: 1, orderBy: { position: "asc" } },
    },
  });

  return (
    <div className="pb-20">
      {/* Hero Banner */}
      <section className="relative bg-brand-50 py-20 sm:py-32 dark:bg-gray-900">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-6xl dark:text-white">
              Indumentaria sanitaria <span className="text-brand-600 dark:text-brand-400">de alta calidad</span>
            </h1>
            <p className="mt-6 text-lg text-gray-600 dark:text-gray-300">
              Ambos médicos, chaquetas y pantalones confeccionados con telas antifluido, spandex y arciel. Diseñados para tu confort.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/productos">
                <Button size="lg" variant="primary" className="shadow-lg shadow-accent-500/20 hover:shadow-accent-500/40 transition-all">
                  Ver catálogo
                </Button>
              </Link>
              <Link href="/productos?tipo=conjunto">
                <Button size="lg" variant="outline" className="border-gray-300 bg-white/50 backdrop-blur-sm hover:bg-white dark:border-gray-700 dark:bg-gray-800/50 dark:text-white dark:hover:bg-gray-800">
                  Ver conjuntos
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative hidden aspect-square lg:block">
             <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-brand-200 to-surgical-200 opacity-50 dark:from-brand-900 dark:to-surgical-900" />
             <div className="absolute inset-0 flex items-center justify-center text-brand-800 dark:text-brand-200">
               <span className="text-2xl font-bold opacity-50">Imagen de Portada</span>
             </div>
          </div>
        </div>
      </section>

      {/* Categorías Rápidas */}
      <section className="container-page py-16">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: "Femenino", href: "/productos?genero=FEMENINO", color: "bg-pink-50 text-pink-700 hover:bg-pink-100 dark:bg-pink-950/30 dark:text-pink-300 dark:hover:bg-pink-900/50 dark:border dark:border-pink-900/50" },
            { label: "Masculino", href: "/productos?genero=MASCULINO", color: "bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/30 dark:text-blue-300 dark:hover:bg-blue-900/50 dark:border dark:border-blue-900/50" },
            { label: "Unisex", href: "/productos?genero=UNISEX", color: "bg-gray-50 text-gray-700 hover:bg-gray-100 dark:bg-gray-800/50 dark:text-gray-300 dark:hover:bg-gray-800 dark:border dark:border-gray-700" },
            { label: "Ver todo", href: "/productos", color: "bg-accent-50 text-accent-700 hover:bg-accent-100 dark:bg-accent-950/30 dark:text-accent-300 dark:hover:bg-accent-900/50 dark:border dark:border-accent-900/50" },
          ].map((cat) => (
            <Link key={cat.label} href={cat.href} className={`flex h-20 items-center justify-center rounded-xl font-bold transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${cat.color}`}>
              {cat.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Productos Destacados */}
      <section className="container-page">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Destacados de la semana</h2>
          <Link href="/productos" className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">
            Ver todos →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} isNew={true} />
          ))}
        </div>
      </section>
    </div>
  );
}