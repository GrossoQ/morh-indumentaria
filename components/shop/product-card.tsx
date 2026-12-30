// components/shop/product-card.tsx
import Image from "next/image";
import Link from "next/link";
import { Shirt, Layers, Stethoscope } from "lucide-react";
import { formatPrice, formatInstallments, toTitleCase } from "@/lib/utils";

type ProductCardProps = {
  product: {
    id: string;
    slug: string;
    name: string;
    basePrice: number;
    salePct?: number | null;
    installments: number;
    images: { url: string; alt: string | null }[];
    garmentType: string;
    variants?: { color: string; colorHex: string | null; size: string; stock: number }[];
  };
  isNew?: boolean;
  isOffer?: boolean;
  isBundle?: boolean;
};

const GARMENT: Record<string, { label: string; icon: typeof Shirt }> = {
  JACKET: { label: "Chaqueta", icon: Shirt },
  PANTS: { label: "Pantalón", icon: Layers },
  CAP: { label: "Cofia", icon: Stethoscope },
};

function GarmentLabel({ type }: { type: string }) {
  const g = GARMENT[type];
  if (!g) return <span>{type}</span>;
  const Icon = g.icon;
  return (
    <span className="flex items-center gap-1">
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {g.label}
    </span>
  );
}

export function ProductCard({
  product,
  isNew,
  isOffer,
  isBundle,
}: ProductCardProps) {
  const salePct =
    product.salePct && product.salePct > 0 && product.salePct < 100
      ? product.salePct
      : null;

  const discountPrice = salePct
    ? Math.round(product.basePrice * (1 - salePct / 100))
    : null;

  const finalPrice = discountPrice ?? product.basePrice;

  // Badges (máximo 2 para que no tapen la foto)
  const badges = [
    isBundle && { text: "Conjunto", className: "bg-mimo-secondary text-mimo-on-secondary" },
    salePct && { text: `-${salePct}%`, className: "bg-mimo-tertiary text-mimo-on-tertiary" },
    isNew && { text: "Nuevo", className: "bg-mimo-primary text-mimo-on-primary" },
    isOffer && !salePct && { text: "Destacado", className: "bg-mimo-lilac-accent text-mimo-on-lilac-container" },
  ]
    .filter(Boolean)
    .slice(0, 2) as { text: string; className: string }[];

  // Colores únicos y talles disponibles (solo si hay datos)
  const colorMap = new Map<string, { name: string; hex: string | null }>();
  const sizeSet = new Set<string>();
  (product.variants ?? []).forEach((v) => {
    if (v.stock > 0) {
      if (!colorMap.has(v.color)) {
        colorMap.set(v.color, { name: v.color, hex: v.colorHex });
      }
      if (v.size && v.size !== "XXL" && v.size !== "XXXL") sizeSet.add(v.size);
    }
  });
  const colors = Array.from(colorMap.values()).slice(0, 5); // máx 5 swatches
  const sizes = Array.from(sizeSet).sort((a, b) => {
    const order = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "Único"];
    return order.indexOf(a) - order.indexOf(b);
  });

  return (
    <Link
      href={`/productos/${product.slug}`}
      className="group flex h-full flex-col gap-2.5 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-3 shadow-mimo transition-shadow hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mimo-primary dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
    >
      <div className="relative aspect-[3/4] overflow-hidden rounded-mimo-sm bg-mimo-surface-container-low dark:bg-mimo-surface-container-low-dark">
        <Image
          src={product.images[0]?.url || "/placeholder.svg"}
          alt={product.images[0]?.alt || product.name}
          fill
          unoptimized
          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
          className="object-cover transition-transform duration-300 [@media(hover:hover)]:group-hover:scale-105"
        />

        {badges.length > 0 && (
          <div className="absolute left-2 top-2 flex flex-col gap-1">
            {badges.map((b) => (
              <span
                key={b.text}
                className={`w-fit rounded-full px-2 py-0.5 text-[11px] font-bold ${b.className}`}
              >
                {b.text}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5">
        <p className="font-label text-label-sm text-mimo-primary dark:text-mimo-primary-dark">
          <GarmentLabel type={product.garmentType} />
        </p>

        <h3 className="line-clamp-2 font-headline text-body-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
          {toTitleCase(product.name)}
        </h3>

        {/* Precio */}
        <div className="flex flex-wrap items-baseline gap-x-2">
          {discountPrice ? (
            <>
              <p className="font-headline text-title-md text-mimo-tertiary dark:text-mimo-tertiary-dark">
                {formatPrice(discountPrice)}
              </p>
              <p className="text-xs text-mimo-on-surface-variant line-through dark:text-mimo-on-surface-variant-dark">
                {formatPrice(product.basePrice)}
              </p>
            </>
          ) : (
            <p className="font-headline text-title-md text-mimo-primary dark:text-mimo-primary-dark">
              {formatPrice(product.basePrice)}
            </p>
          )}
        </div>

        {/* Cuotas */}
        {product.installments > 1 && (
          <p className="font-body text-[11px] text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            {formatInstallments(finalPrice, product.installments)}
          </p>
        )}

        {/* Swatches de color (solo si hay más de 1 color) */}
        {colors.length > 1 && (
          <div className="mt-1 flex items-center gap-1">
            {colors.map((c) => (
              <span
                key={c.name}
                className="h-3.5 w-3.5 rounded-full border border-mimo-outline-variant dark:border-mimo-outline-variant-dark"
                style={{ backgroundColor: c.hex ?? "#ccc" }}
                title={c.name}
                aria-label={c.name}
              />
            ))}
          </div>
        )}

        {/* Talles disponibles (solo si hay más de 1 talle) */}
        {sizes.length > 1 && (
          <span className="font-mono text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            {sizes.slice(0, 5).join(" · ")}
          </span>
        )}
      </div>
    </Link>
  );
}