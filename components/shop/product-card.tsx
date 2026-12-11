// components/shop/product-card.tsx
import Image from "next/image";
import Link from "next/link";
import { Shirt, Layers, Stethoscope } from "lucide-react";
import { formatPrice, formatInstallments } from "@/lib/utils";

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

export function ProductCard({ product, isNew, isOffer, isBundle }: ProductCardProps) {
  const salePct =
    product.salePct && product.salePct > 0 && product.salePct < 100
      ? product.salePct
      : null;

  const discountPrice = salePct
    ? Math.round(product.basePrice * (1 - salePct / 100))
    : null;

  const finalPrice = discountPrice ?? product.basePrice;

  // Máximo 2 badges para que no tapen la foto
  const badges = [
    isBundle && { text: "Conjunto", className: "bg-surgical-500" },
    salePct && { text: `-${salePct}%`, className: "bg-red-500" },
    isNew && { text: "Nuevo", className: "bg-brand-500" },
    isOffer && !salePct && { text: "Destacado", className: "bg-accent-500" },
  ]
    .filter(Boolean)
    .slice(0, 2) as { text: string; className: string }[];

  return (
    <Link
      href={`/productos/${product.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-card transition-all hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-gray-800 dark:bg-gray-900"
    >
      <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
        <Image
          src={product.images[0]?.url || "/placeholder.svg"}
          alt={product.images[0]?.alt || product.name}
          fill
          unoptimized
          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
          className="object-cover transition-transform duration-300 [@media(hover:hover)]:group-hover:scale-105"
        />

        {badges.length > 0 && (
          <div className="absolute left-2 top-2 flex flex-col gap-1 sm:left-3 sm:top-3">
            {badges.map((b) => (
              <span
                key={b.text}
                className={`w-fit rounded px-1.5 py-0.5 text-[11px] font-bold text-white sm:px-2 sm:py-1 sm:text-xs ${b.className}`}
              >
                {b.text}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="text-xs font-medium text-brand-600 dark:text-brand-400">
          <GarmentLabel type={product.garmentType} />
        </p>

        <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
          {product.name}
        </h3>

        <div className="mt-auto pt-3">
          {discountPrice ? (
            <div className="flex flex-wrap items-baseline gap-x-2">
              <p className="text-lg font-bold text-red-600 sm:text-xl dark:text-red-400">
                {formatPrice(discountPrice)}
              </p>
              <p className="text-xs text-gray-400 line-through dark:text-gray-500">
                {formatPrice(product.basePrice)}
              </p>
            </div>
          ) : (
            <p className="text-lg font-bold text-gray-900 sm:text-xl dark:text-white">
              {formatPrice(product.basePrice)}
            </p>
          )}

          {product.installments > 1 && (
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              {formatInstallments(finalPrice, product.installments)}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}