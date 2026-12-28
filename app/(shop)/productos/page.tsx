// app/(shop)/productos/page.tsx
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/shop/product-card";
import { Filters } from "@/components/shop/filters";
import { Prisma } from "@prisma/client";

type SearchParams = {
  genero?: string;
  sexo?: string;
  talle?: string;
  tela?: string;
  tipo?: string;
  q?: string;
  oferta?: string;
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const where: Prisma.ProductWhereInput = {
    status: "ACTIVE",
  };

  if (searchParams.genero) {
    where.gender = searchParams.genero as any; // Femenino, Masculino o Unisex
  }
  if (searchParams.sexo) {
    // El sexo vive en la variante, así que filtramos los productos que tengan
    // al menos una variante con ese sexo (HOMBRE o MUJER)
    where.variants = {
      ...(where.variants as any),
      some: {
        ...((where.variants as any)?.some || {}),
        contextura: searchParams.sexo,
      },
    };
  }
  if (searchParams.tela) {
    where.fabric = { contains: searchParams.tela, mode: "insensitive" };
  }

  if (searchParams.oferta === "true") {
    where.AND = [
      ...(where.AND as any || []),
      { salePct: { not: null, gt: 0 } }, // <-- Asegurarnos de que sea > 0
    ];
  }
  
  // Filtro por Tipo de Prenda
  if (searchParams.tipo === "CONJUNTO") {
    where.bundleJackets = { some: { active: true } };
  } else if (searchParams.tipo) {
    where.garmentType = searchParams.tipo as any;
  }

  // Buscador
  if (searchParams.q) {
    const query = searchParams.q.toLowerCase().trim();
    
    // Si el cliente busca "chaqueta" o "jacket", filtramos por garmentType
    const isJacketSearch = query.includes("chaqueta") || query.includes("jacket");
    const isPantsSearch = query.includes("pantalon") || query.includes("pantalón") || query.includes("pants");
    const isCapSearch = query.includes("cofia") || query.includes("cap");
    
    if (isJacketSearch && !searchParams.tipo) {
      where.garmentType = "JACKET";
    } else if (isPantsSearch && !searchParams.tipo) {
      where.garmentType = "PANTS";
    } else if (isCapSearch && !searchParams.tipo) {
      where.garmentType = "CAP";
    } else {
      // Si no es una búsqueda por tipo (o ya hay un filtro de tipo), buscamos por texto
      where.OR = [
        { name: { contains: searchParams.q, mode: "insensitive" } },
        { description: { contains: searchParams.q, mode: "insensitive" } },
        { line: { contains: searchParams.q, mode: "insensitive" } },
      ];
    }
  }

  if (searchParams.talle) {
    where.variants = {
      some: {
        size: searchParams.talle,
        stock: { gt: 0 },
      },
    };
  }

  const products = await prisma.product.findMany({
    where,
    include: {
      images: { take: 1, orderBy: { position: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container-page py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {searchParams.q ? `Resultados para "${searchParams.q}"` : "Todos los productos"}
        </h1>
        <p className="text-gray-500 mt-1 dark:text-gray-400">
          {products.length} {products.length === 1 ? "producto encontrado" : "productos encontrados"}
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Filtros Laterales */}
        <Filters />

        {/* Grilla de Productos */}
        <div className="flex-1">
          {products.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-800">
              <p className="text-gray-500 dark:text-gray-400">No encontramos productos con esos filtros.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} isNew={false} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}