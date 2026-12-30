// app/(shop)/productos/page.tsx
import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/shop/product-card";
import { Filters } from "@/components/shop/filters";
import { SortSelect } from "@/components/shop/sort-select";
import { Prisma } from "@prisma/client";

type SearchParams = {
  genero?: string;
  patron?: string;
  sexo?: string;
  talle?: string;
  tela?: string;
  tipo?: string;
  color?: string;
  q?: string;
  oferta?: string;
  orden?: string;
};

const ORDER_OPTIONS = [
  { value: "relevancia", label: "Más elegidos" },
  { value: "precio-asc", label: "Menor precio" },
  { value: "precio-desc", label: "Mayor precio" },
  { value: "novedades", label: "Novedades" },
  { value: "ofertas", label: "Ofertas primero" },
] as const;

function resolveOrderBy(orden?: string): Prisma.ProductOrderByWithRelationInput {
  switch (orden) {
    case "precio-asc":
      return { basePrice: "asc" };
    case "precio-desc":
      return { basePrice: "desc" };
    case "novedades":
      return { createdAt: "desc" };
    case "ofertas":
      return { salePct: "desc" };
    case "relevancia":
    default:
      return { createdAt: "desc" };
  }
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const where: Prisma.ProductWhereInput = {
    status: "ACTIVE",
  };

  if (searchParams.genero) {
    where.gender = searchParams.genero as any;
  }
  if (searchParams.tela) {
    where.fabric = { contains: searchParams.tela, mode: "insensitive" };
  }

  if (searchParams.oferta === "true") {
    where.AND = [
      ...((where.AND as any) || []),
      { salePct: { not: null, gt: 0 } },
    ];
  }

  if (searchParams.patron === "ESTAMPADO" || searchParams.patron === "LISO") {
    where.pattern = searchParams.patron;
  }

  // Filtro por Tipo de Prenda / Estampado o Liso
  if (searchParams.tipo === "CONJUNTO") {
    where.bundleJackets = { some: { active: true } };
  } else if (searchParams.tipo === "ESTAMPADO" || searchParams.tipo === "LISO") {
    where.pattern = searchParams.tipo;
  } else if (
    searchParams.tipo === "JACKET" ||
    searchParams.tipo === "PANTS" ||
    searchParams.tipo === "CAP"
  ) {
    where.garmentType = searchParams.tipo;
  } else if (searchParams.tipo) {
    where.id = "__sin_resultados__";
  }

  // Buscador
  if (searchParams.q) {
    const query = searchParams.q.toLowerCase().trim();

    const isJacketSearch =
      query.includes("chaqueta") || query.includes("jacket");
    const isPantsSearch =
      query.includes("pantalon") ||
      query.includes("pantalón") ||
      query.includes("pants");
    const isCapSearch = query.includes("cofia") || query.includes("cap");

    if (isJacketSearch && !searchParams.tipo) {
      where.garmentType = "JACKET";
    } else if (isPantsSearch && !searchParams.tipo) {
      where.garmentType = "PANTS";
    } else if (isCapSearch && !searchParams.tipo) {
      where.garmentType = "CAP";
    } else {
      where.OR = [
        { name: { contains: searchParams.q, mode: "insensitive" } },
        { description: { contains: searchParams.q, mode: "insensitive" } },
        { line: { contains: searchParams.q, mode: "insensitive" } },
      ];
    }
  }

  // Filtros de variante (contextura, talle, color) en un único `some`
  if (searchParams.sexo || searchParams.talle || searchParams.color) {
    where.variants = {
      some: {
        active: true,
        ...(searchParams.sexo ? { contextura: searchParams.sexo } : {}),
        ...(searchParams.talle
          ? { size: searchParams.talle, stock: { gt: 0 } }
          : {}),
        ...(searchParams.color ? { color: searchParams.color } : {}),
      },
    };
  }

  const [products, allColors] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        images: { take: 1, orderBy: { position: "asc" } },
        variants: {
          where: { active: true },
          select: { color: true, colorHex: true, size: true, stock: true },
        },
      },
      orderBy: resolveOrderBy(searchParams.orden),
    }),
    prisma.variant.findMany({
      where: {
        active: true,
        product: { status: "ACTIVE" },
      },
      select: { color: true },
      distinct: ["color"],
    }),
  ]);

  const availableColors = allColors
    .map((v) => v.color)
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));

  const currentOrden = searchParams.orden || "relevancia";
  const hasAnyFilter =
    Boolean(searchParams.genero) ||
    Boolean(searchParams.sexo) ||
    Boolean(searchParams.talle) ||
    Boolean(searchParams.tela) ||
    Boolean(searchParams.tipo) ||
    Boolean(searchParams.color) ||
    Boolean(searchParams.q) ||
    Boolean(searchParams.oferta);

  return (
    <div className="container-page py-6 sm:py-10">
      {/* ===== Encabezado con breadcrumb + contador + ordenar ===== */}
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4 border-b border-mimo-outline-variant pb-4 sm:mb-8 dark:border-mimo-outline-variant-dark">
        <div className="flex min-w-0 flex-col gap-1">
          <nav
            aria-label="Ruta de navegación"
            className="flex items-center gap-2 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
          >
            <Link
              href="/"
              className="hover:text-mimo-primary dark:hover:text-mimo-primary-dark"
            >
              Inicio
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Catálogo
            </span>
          </nav>

          <h1 className="font-headline text-headline-md text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
            {searchParams.q
              ? `Resultados para "${searchParams.q}"`
              : "Catálogo de ambos pediátricos"}
          </h1>

          <p className="font-body text-body-sm tabular-nums text-mimo-on-surface-variant sm:text-body-md dark:text-mimo-on-surface-variant-dark">
            {products.length}{" "}
            {products.length === 1
              ? "producto encontrado"
              : "productos encontrados"}
          </p>
        </div>

        {/* Ordenar por (desktop) */}
        <div className="hidden sm:block">
          <Suspense
            fallback={
              <div className="h-10 w-44 rounded-full bg-mimo-surface-container-low" />
            }
          >
            <SortSelect />
          </Suspense>
        </div>
      </div>

      {/* ===== Layout: filtros + grilla ===== */}
      <div className="flex flex-col gap-6 md:flex-row md:gap-8">
        <Filters availableColors={availableColors} currentOrder={currentOrden} />

        <div className="min-w-0 flex-1">
          {products.length === 0 ? (
            <div
              key={JSON.stringify(searchParams)}
              className="animate-admin-page flex flex-col items-center gap-3 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-low p-10 text-center dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark"
            >
              <h3 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                No encontramos ambos con esa combinación
              </h3>
              <p className="font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                Probá quitando alguno de los filtros de color o talle.
              </p>
              {hasAnyFilter && (
                <Link
                  href="/productos"
                  className="mimo-btn-primary mt-2"
                >
                  Ver todos los ambos
                </Link>
              )}
            </div>
          ) : (
            <div
              key={JSON.stringify(searchParams)}
              className="animate-admin-page grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4"
            >
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isNew={false}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}