// app/(shop)/page.tsx
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  Ruler,
  Star,
  Info,
  WashingMachine,
  Heart,
  BriefcaseMedical,
  PenTool,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/shop/product-card";
import { NewsletterForm } from "@/components/shop/newsletter-form";

// ============================================================
// CATEGORÍAS (5)
// ============================================================
const CATEGORIES = [
  {
    label: "Femenino",
    href: "/productos?genero=FEMENINO",
    color:
      "bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark",
  },
  {
    label: "Masculino",
    href: "/productos?genero=MASCULINO",
    color:
      "bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark",
  },
  {
    label: "Estampados",
    href: "/productos?tipo=ESTAMPADO",
    color:
      "bg-mimo-lilac-container text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark",
  },
  {
    label: "Lisos",
    href: "/productos?tipo=LISO",
    color:
      "bg-mimo-tertiary-container text-mimo-on-tertiary-container dark:bg-mimo-tertiary-container-dark dark:text-mimo-on-tertiary-container-dark",
  },
  {
    label: "Ofertas",
    href: "/productos?oferta=true",
    color:
      "bg-mimo-surface-container text-mimo-on-surface border border-mimo-outline-variant dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-dark dark:border-mimo-outline-variant-dark",
  },
];

// ============================================================
// BENEFICIOS (4)
// ============================================================
const BENEFITS = [
  {
    icon: WashingMachine,
    title: "Tela resistente",
    text: "Arciel con spandex antimanchas que mantiene los colores vivos lavado tras lavado.",
    iconBg:
      "bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark",
  },
  {
    icon: Heart,
    title: "Comodidad total",
    text: "Tejido liviano, respirable y elástico en 4 direcciones para agacharte y jugar sin tirantez.",
    iconBg:
      "bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark",
  },
  {
    icon: BriefcaseMedical,
    title: "Bolsillos amplios",
    text: "Compartimentos reforzados para estetoscopio, linterna, sellos, stickers y celular.",
    iconBg:
      "bg-mimo-lilac-container text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark",
  },
  {
    icon: PenTool,
    title: "Bordado personalizado",
    text: "Sumá tu nombre, especialidad y una nubecita o estrella bordada en el bolsillo.",
    iconBg:
      "bg-mimo-tertiary-container text-mimo-on-tertiary-container dark:bg-mimo-tertiary-container-dark dark:text-mimo-on-tertiary-container-dark",
  },
];

// ============================================================
// GUÍA DE TALLES
// ============================================================
const SIZE_GUIDE = [
  { size: "XS", chest: "80 - 85 cm", waist: "60 - 65 cm", hip: "86 - 91 cm" },
  { size: "S", chest: "86 - 92 cm", waist: "66 - 72 cm", hip: "92 - 98 cm" },
  { size: "M", chest: "93 - 99 cm", waist: "73 - 79 cm", hip: "99 - 105 cm" },
  { size: "L", chest: "100 - 107 cm", waist: "80 - 87 cm", hip: "106 - 113 cm" },
  { size: "XL", chest: "108 - 116 cm", waist: "88 - 96 cm", hip: "114 - 122 cm" },
];

// ============================================================
// OPINIONES (ejemplo)
// ============================================================
const REVIEWS = [
  {
    text: "El ambo de dinosaurios cambió por completo mis consultas. Los chicos llegan nerviosos y enseguida se ponen a señalar los dibujos.",
    author: "Dra. Martina López",
    role: "Pediatra · Córdoba (Ejemplo)",
    initial: "M",
    avatarBg:
      "bg-mimo-secondary-container text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark",
  },
  {
    text: "Hago guardias de 12 horas en neonatología y la tela no me da calor ni se arruga. El bordado con mi nombre quedó súper prolijo.",
    author: "Enf. Lucas Fernández",
    role: "Enfermero · CABA (Ejemplo)",
    initial: "L",
    avatarBg:
      "bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark",
  },
  {
    text: "El ambo de animalitos en lila es mi favorito. Lo lavo todas las semanas y los colores pastel siguen intactos como el primer día.",
    author: "Od. Valentina Gómez",
    role: "Odontopediatra · Rosario (Ejemplo)",
    initial: "V",
    avatarBg:
      "bg-mimo-lilac-container text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark",
  },
];

export default async function HomePage() {
  // ============================================================
  // PRODUCTOS MÁS VENDIDOS (8) con fallback a recientes
  // ============================================================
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

  const salesByProduct: Record<string, number> = {};
  for (const order of paidOrders) {
    for (const item of order.items) {
      const productId = item.variant?.productId;
      if (productId) {
        salesByProduct[productId] =
          (salesByProduct[productId] || 0) + item.quantity;
      }
    }
  }

  const topProductIds = Object.entries(salesByProduct)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([id]) => id);

  const fallbackIds = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      id: { notIn: topProductIds },
    },
    take: Math.max(0, 8 - topProductIds.length),
    select: { id: true },
    orderBy: { createdAt: "desc" },
  });

  const finalIds = [...topProductIds, ...fallbackIds.map((p) => p.id)];

  const featuredProducts = await prisma.product.findMany({
    where: { id: { in: finalIds } },
    include: {
      images: { take: 1, orderBy: { position: "asc" } },
      variants: {
        select: { color: true, colorHex: true, size: true, stock: true },
      },
    },
  });

  const orderedProducts = finalIds
    .map((id) => featuredProducts.find((p) => p.id === id))
    .filter(Boolean) as typeof featuredProducts;

  return (
    <div className="pb-12 sm:pb-20">
      {/* ===================================================== */}
      {/* HERO BANNER */}
      {/* ===================================================== */}
      <section className="container-page pt-4 pb-10 sm:pt-8 sm:pb-16">
        <div className="grid items-center gap-0 overflow-hidden rounded-mimo-lg border border-mimo-outline-variant bg-mimo-primary-container shadow-mimo lg:grid-cols-12 dark:border-mimo-outline-variant-dark dark:bg-mimo-primary-container-dark">
          {/* Texto — mobile: después de la imagen */}
          <div className="order-2 flex flex-col items-start gap-4 p-5 sm:gap-6 sm:p-10 lg:order-1 lg:col-span-6 lg:p-12">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mimo-surface-container-lowest px-3 py-1.5 font-body text-body-sm text-mimo-on-primary-container shadow-sm sm:px-3.5 dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-primary-container-dark">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span className="sm:hidden">Nueva colección 2026</span>
              <span className="hidden sm:inline">
                Nueva colección pediátrica 2026
              </span>
            </span>

            <h1 className="text-balance font-display text-display-lg-mobile text-mimo-on-primary-container sm:text-display-lg dark:text-mimo-on-primary-container-dark">
              Ambos pensados para cuidar con una sonrisa
            </h1>

            <p className="max-w-prose text-pretty font-body text-body-md text-mimo-on-primary-container sm:text-body-lg dark:text-mimo-on-primary-container-dark">
              Telas suaves, estampados originales que tranquilizan a los chicos
              y cortes cómodos diseñados para tus guardias y consultorios.
            </p>

            <div className="flex w-full flex-col items-stretch gap-3 pt-1 sm:w-auto sm:flex-row sm:items-center sm:gap-4 sm:pt-2">
              <Link href="/productos" className="mimo-btn-primary w-full sm:w-auto">
                <span>Ver colección</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="#guia-talles"
                className="mimo-btn-secondary hidden sm:inline-flex"
              >
                Guía de talles
              </Link>
            </div>
          </div>

          {/* Imagen — mobile: primero */}
          <div className="relative order-1 aspect-[16/10] w-full bg-mimo-surface-container-low sm:aspect-auto sm:min-h-[280px] lg:order-2 lg:col-span-6 lg:min-h-[440px] dark:bg-mimo-surface-container-low-dark">
            <div className="absolute inset-0 flex items-center justify-center px-6 text-center font-headline text-title-lg text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              {/* TODO: reemplazar por <Image src="..." /> de Cloudinary */}
              Imagen de portada
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================== */}
      {/* CATEGORÍAS (5) */}
      {/* ===================================================== */}
      <section id="categorias" className="container-page pb-10 sm:pb-16">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
          <div>
            <h2 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
              Explorá por categoría
            </h2>
            <p className="mt-1 font-body text-body-sm text-mimo-on-surface-variant sm:text-body-md dark:text-mimo-on-surface-variant-dark">
              Elegí el estilo ideal para tu consultorio o guardia.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {CATEGORIES.slice(0, 4).map((cat) => (
            <Link
              key={cat.label}
              href={cat.href}
              className={`flex h-full flex-col items-center gap-2 rounded-mimo-lg p-3 text-center shadow-sm transition-opacity duration-200 hover:opacity-95 sm:gap-3 sm:p-4 ${cat.color}`}
            >
              <div className="aspect-square w-full overflow-hidden rounded-mimo-md bg-mimo-surface-container-lowest dark:bg-mimo-surface-container-lowest-dark">
                {/* TODO: reemplazar por imagen real de Cloudinary */}
                <div className="flex h-full w-full items-center justify-center font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                  Imagen
                </div>
              </div>
              <h3 className="font-headline text-title-md">{cat.label}</h3>
            </Link>
          ))}

          {/* Ofertas — full-width horizontal en mobile, card normal en desktop */}
          <Link
            href={CATEGORIES[4].href}
            className={`col-span-2 flex items-center gap-3 rounded-mimo-lg p-3 shadow-sm transition-opacity duration-200 hover:opacity-95 sm:col-span-1 sm:flex-col sm:gap-3 sm:p-4 sm:text-center ${CATEGORIES[4].color}`}
          >
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-mimo-md bg-mimo-surface-container-lowest sm:aspect-square sm:h-auto sm:w-full dark:bg-mimo-surface-container-lowest-dark">
              {/* TODO: reemplazar por imagen real de Cloudinary */}
              <div className="flex h-full w-full items-center justify-center font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                Img
              </div>
            </div>
            <div className="text-left sm:text-center">
              <h3 className="font-headline text-title-md">{CATEGORIES[4].label}</h3>
              <p className="font-body text-body-sm text-mimo-on-surface-variant sm:hidden dark:text-mimo-on-surface-variant-dark">
                Descuentos especiales
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* ===================================================== */}
      {/* MÁS VENDIDOS (8) */}
      {/* ===================================================== */}
      <section id="mas-vendidos" className="container-page pb-10 sm:pb-16">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-8">
          <div>
            <h2 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
              Los 8 más elegidos
            </h2>
            <p className="mt-1 font-body text-body-sm text-mimo-on-surface-variant sm:text-body-md dark:text-mimo-on-surface-variant-dark">
              Estampados propios y lisos suaves que acompañan cada consulta.
            </p>
          </div>
          <span className="rounded-full bg-mimo-secondary-container px-3 py-1 font-body text-label-sm text-mimo-on-secondary-container sm:px-4 sm:py-1.5 sm:text-body-sm dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark">
            Stock listo para envío inmediato
          </span>
        </div>

        {orderedProducts.length === 0 ? (
          <p className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest px-6 py-10 text-center font-body text-body-md text-mimo-on-surface-variant dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-variant-dark">
            Pronto vamos a tener novedades.
          </p>
        ) : (
          <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
            {orderedProducts.map((product) => (
              <ProductCard key={product.id} product={product} isNew={false} />
            ))}
          </div>
        )}

        <div className="mt-6 flex justify-center sm:mt-8">
          <Link href="/productos" className="mimo-btn-secondary">
            Ver todo el catálogo
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ===================================================== */}
      {/* BENEFICIOS (4) */}
      {/* ===================================================== */}
      <section id="beneficios" className="container-page pb-10 sm:pb-16">
        <div className="rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-low p-5 sm:p-10 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark">
          <div className="mx-auto mb-6 max-w-2xl text-center sm:mb-10">
            <h2 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
              Pensados para tu ritmo de guardia
            </h2>
            <p className="mt-2 font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              Cada detalle está confeccionado en talleres argentinos para
              resistir lavados frecuentes sin perder suavidad.
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="flex h-full items-start gap-3 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 sm:flex-col sm:gap-3 sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-mimo-md sm:h-12 sm:w-12 ${b.iconBg}`}
                  >
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      {b.title}
                    </h3>
                    <p className="mt-1 text-pretty font-body text-body-sm text-mimo-on-surface-variant sm:mt-0 dark:text-mimo-on-surface-variant-dark">
                      {b.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================== */}
      {/* GUÍA DE TALLES */}
      {/* ===================================================== */}
      <section id="guia-talles" className="container-page pb-10 sm:pb-16">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-4 lg:col-span-5">
            <h2 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
              Guía de talles
            </h2>
            <p className="text-pretty font-body text-body-sm text-mimo-on-surface-variant sm:text-body-md dark:text-mimo-on-surface-variant-dark">
              Tomá tus medidas sobre el cuerpo sin ajustar el centímetro.
              Nuestros moldes tienen calce relajado para que te muevas con
              libertad durante toda la jornada.
            </p>
            <div className="flex items-start gap-3 rounded-mimo-md bg-mimo-lilac-container p-4 text-mimo-on-lilac-container dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark">
              <Ruler className="h-5 w-5 shrink-0" aria-hidden="true" />
              <p className="min-w-0 text-pretty font-body text-body-sm">
                ¿Estás entre dos talles? Elegí el más grande si preferís un
                calce holgado o el más chico si buscás un corte entallado.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="w-full overflow-x-auto rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest shadow-sm dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
              <table className="w-full border-collapse text-left">
                <thead className="bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
                  <tr>
                    <th scope="col" className="px-3 py-2.5 sm:px-5 sm:py-3.5">
                      <span className="font-label text-body-sm sm:text-label-lg">Talle</span>
                    </th>
                    <th scope="col" className="px-3 py-2.5 sm:px-5 sm:py-3.5">
                      <span className="font-label text-body-sm sm:text-label-lg">Pecho</span>
                    </th>
                    <th scope="col" className="px-3 py-2.5 sm:px-5 sm:py-3.5">
                      <span className="font-label text-body-sm sm:text-label-lg">Cintura</span>
                    </th>
                    <th scope="col" className="px-3 py-2.5 sm:px-5 sm:py-3.5">
                      <span className="font-label text-body-sm sm:text-label-lg">Cadera</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mimo-outline-variant dark:divide-mimo-outline-variant-dark">
                  {SIZE_GUIDE.map((row) => (
                    <tr
                      key={row.size}
                      className="transition-colors hover:bg-mimo-surface-container-low dark:hover:bg-mimo-surface-container-low-dark"
                    >
                      <td className="px-3 py-2.5 sm:px-5 sm:py-3">
                        <span className="font-mono text-mono-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
                          {row.size}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 sm:px-5 sm:py-3">
                        <span className="font-body text-body-sm tabular-nums text-mimo-on-surface sm:text-body-md dark:text-mimo-on-surface-dark">
                          {row.chest}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 sm:px-5 sm:py-3">
                        <span className="font-body text-body-sm tabular-nums text-mimo-on-surface sm:text-body-md dark:text-mimo-on-surface-dark">
                          {row.waist}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 sm:px-5 sm:py-3">
                        <span className="font-body text-body-sm tabular-nums text-mimo-on-surface sm:text-body-md dark:text-mimo-on-surface-dark">
                          {row.hip}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================== */}
      {/* OPINIONES (3, ejemplo — 3ra oculta en mobile) */}
      {/* ===================================================== */}
      <section id="opiniones" className="container-page pb-10 sm:pb-16">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-8">
          <div>
            <h2 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
              Quienes ya atienden con MORH Indumentaria
            </h2>
            <p className="mt-1 font-body text-body-sm text-mimo-on-surface-variant sm:text-body-md dark:text-mimo-on-surface-variant-dark">
              Reseñas reales de muestra para visualizar el formato en tienda.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-mimo-lilac-container px-3 py-1 text-mimo-on-lilac-container sm:px-3.5 sm:py-1.5 dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark">
            <Info className="h-4 w-4" aria-hidden="true" />
            <span className="font-body text-label-sm">Opiniones de ejemplo</span>
          </span>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-3 sm:gap-6 lg:grid-cols-3">
          {REVIEWS.map((r, idx) => (
            <article
              key={r.author}
              className={`h-full flex-col justify-between gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-sm sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark ${
                idx === 2 ? "hidden lg:flex" : "flex"
              }`}
            >
              <div className="flex flex-col gap-3">
                <div
                  className="flex items-center gap-1 text-mimo-tertiary dark:text-mimo-tertiary-dark"
                  aria-label="5 de 5 estrellas"
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-current"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="text-pretty font-body text-body-sm text-mimo-on-surface sm:text-body-md dark:text-mimo-on-surface-dark">
                  &ldquo;{r.text}&rdquo;
                </p>
              </div>
              <header className="flex items-center gap-2.5 border-t border-mimo-outline-variant pt-2 sm:gap-3 dark:border-mimo-outline-variant-dark">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-headline text-body-md sm:h-10 sm:w-10 sm:text-title-md ${r.avatarBg}`}
                >
                  {r.initial}
                </div>
                <div className="min-w-0">
                  <h3 className="font-headline text-body-md text-mimo-on-surface sm:text-title-md dark:text-mimo-on-surface-dark">
                    {r.author}
                  </h3>
                  <p className="font-body text-label-sm text-mimo-on-surface-variant sm:text-body-sm dark:text-mimo-on-surface-variant-dark">
                    {r.role}
                  </p>
                </div>
              </header>
            </article>
          ))}
        </div>
      </section>

      {/* ===================================================== */}
      {/* NEWSLETTER */}
      {/* ===================================================== */}
      <section className="container-page pb-10 sm:pb-16">
        <div className="flex flex-col justify-between gap-4 rounded-mimo-xl border border-mimo-outline-variant bg-mimo-secondary-container p-5 text-mimo-on-secondary-container sm:gap-6 sm:p-10 lg:flex-row lg:items-center lg:gap-8 dark:border-mimo-outline-variant-dark dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark">
          <div className="max-w-lg">
            <h2 className="font-headline text-title-lg sm:text-headline-lg">
              Recibí un 10% OFF en tu primer ambo
            </h2>
            <p className="mt-1.5 text-pretty font-body text-body-sm sm:text-body-md">
              Enterate antes que nadie de los nuevos estampados pediátricos y
              reposiciones de stock.
            </p>
          </div>

          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}