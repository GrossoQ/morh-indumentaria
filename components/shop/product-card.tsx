// components/shop/product-card.tsx
import Image from "next/image";
import Link from "next/link";
import { formatPrice, formatInstallments } from "@/lib/utils";
import { FaTshirt } from "react-icons/fa";
import { PiPantsFill } from "react-icons/pi";
import { FaHatCowboy } from "react-icons/fa";

type ProductCardProps = {
  product: {
    id: string;
    slug: string;
    name: string;
    basePrice: number;
    installments: number;
    images: { url: string; alt: string | null }[];
    garmentType: string;
  };
  isNew?: boolean;
  isOffer?: boolean;
  isBundle?: boolean;
};

// Función para mostrar el tipo de prenda con emoji
function renderGarmentType(type: string) {
  switch (type) {
    case "JACKET": 
      return <span className="flex items-center gap-1"><FaTshirt className="h-3.5 w-3.5" /> JACKET</span>;
    case "PANTS": 
      return <span className="flex items-center gap-1"><PiPantsFill className="h-3.5 w-3.5" /> PANTS</span>;
    case "CAP": 
      return <span className="flex items-center gap-1"><FaHatCowboy className="h-3.5 w-3.5" /> CAP</span>;
    default: 
      return <span>{type}</span>;
  }
}

export function ProductCard({ product, isNew, isOffer, isBundle }: ProductCardProps) {
  return (
    <Link href={`/productos/${product.slug}`} className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-card transition-all hover:shadow-card-hover dark:border-gray-800 dark:bg-gray-900">
      <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
        <Image
          src={product.images[0]?.url || "/placeholder.svg"}
          alt={product.images[0]?.alt || product.name}
          fill
          unoptimized
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1">
          {isBundle && <span className="rounded bg-surgical-500 px-2 py-1 text-xs font-bold text-white">Conjunto</span>}
          {isNew && <span className="rounded bg-brand-500 px-2 py-1 text-xs font-bold text-white">Nuevo</span>}
          {isOffer && <span className="rounded bg-accent-500 px-2 py-1 text-xs font-bold text-white">Oferta</span>}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-brand-600 dark:text-brand-400">
          {renderGarmentType(product.garmentType)}
        </p>
        <h3 className="mt-1 flex-1 text-sm font-semibold text-gray-900 line-clamp-2 dark:text-gray-100">{product.name}</h3>
        
        <div className="mt-4">
          <p className="text-xl font-bold text-gray-900 dark:text-white">{formatPrice(product.basePrice)}</p>
          {product.installments > 1 && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {formatInstallments(product.basePrice, product.installments)}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}