// app/(shop)/carrito/page.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils";

const qtyBtn =
  "flex h-10 w-10 items-center justify-center text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-300 dark:hover:bg-gray-800";

const primaryLink =
  "btn-primary flex h-12 w-full items-center justify-center gap-2 text-base";

export default function CartPage() {
  const { items, removeItem, updateQuantity, getTotal } = useCartStore();

  // El carrito vive en localStorage: hasta montar, el servidor no lo conoce
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="container-page py-8 sm:py-12">
        <div className="mb-6 h-8 w-40 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-900"
            />
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page flex flex-col items-center py-16 text-center sm:py-20">
        <ShoppingBag
          className="mb-4 h-14 w-14 text-gray-300 dark:text-gray-600"
          aria-hidden="true"
        />
        <h1 className="mb-2 text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">
          Tu carrito está vacío
        </h1>
        <p className="mb-6 text-gray-500 sm:mb-8 dark:text-gray-400">
          ¿No sabés qué llevar? Mirá nuestro catálogo.
        </p>
        <Link href="/productos" className={`${primaryLink} sm:w-auto sm:px-8`}>
          Ver productos
        </Link>
      </div>
    );
  }

  const total = getTotal();
  const count = items.reduce((acc, i) => acc + i.quantity, 0);

  const handleClear = () => {
    if (confirm("¿Querés vaciar el carrito?")) {
      items.forEach((i) => removeItem(i.id));
    }
  };

  return (
    // pb-28 deja lugar a la barra fija de mobile
    <div className="container-page py-6 pb-28 sm:py-12 lg:pb-12">
      <div className="mb-5 flex items-center justify-between gap-3 sm:mb-8">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">
          Tu carrito
        </h1>
        <button
          type="button"
          onClick={handleClear}
          className="text-sm text-gray-500 hover:text-red-600 hover:underline dark:text-gray-400 dark:hover:text-red-400"
        >
          Vaciar carrito
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
        {/* Lista de productos */}
        <ul className="min-w-0 space-y-3 sm:space-y-4 lg:col-span-2">
          {items.map((item) => {
            const sizes = [
              item.jacketSize && `Chaqueta ${item.jacketSize}`,
              item.pantsSize && `Pantalón ${item.pantsSize}`,
              item.capSize && `Cofia ${item.capSize}`,
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <li
                key={item.id}
                className="card flex gap-3 p-3 sm:gap-4 sm:p-4 dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-50 sm:h-28 sm:w-28 dark:border-gray-800 dark:bg-gray-800">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="112px"
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-gray-400 dark:text-gray-600">
                      Sin foto
                    </div>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="line-clamp-2 text-sm font-semibold text-gray-900 sm:text-lg dark:text-gray-100">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-gray-500 sm:text-sm dark:text-gray-400">
                        Color: {item.color}
                      </p>
                      {sizes && (
                        <p className="text-xs text-gray-500 sm:text-sm dark:text-gray-400">
                          {sizes}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Quitar ${item.title}`}
                      className="-mr-2 -mt-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 dark:text-gray-500 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                    <div className="flex items-center overflow-hidden rounded-lg border border-gray-300 dark:border-gray-700">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label="Restar una unidad"
                        className={qtyBtn}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span
                        className="w-8 text-center font-medium text-gray-900 dark:text-white"
                        aria-live="polite"
                      >
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label="Sumar una unidad"
                        className={qtyBtn}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="text-right">
                      <span className="block text-base font-bold text-gray-900 sm:text-xl dark:text-white">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                      {item.quantity > 1 && (
                        <span className="block text-xs text-gray-400 dark:text-gray-500">
                          {formatPrice(item.price)} c/u
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Resumen de compra (en mobile queda debajo de la lista) */}
        <aside className="lg:col-span-1">
          <div className="card p-4 sm:p-6 lg:sticky lg:top-24 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="mb-4 text-lg font-bold text-gray-900 sm:text-xl dark:text-white">
              Resumen de compra
            </h2>
            <div className="mb-4 space-y-3 border-b border-gray-200 pb-4 text-sm text-gray-600 sm:mb-6 sm:pb-6 dark:border-gray-800 dark:text-gray-400">
              <div className="flex justify-between gap-2">
                <span>
                  Subtotal ({count} {count === 1 ? "producto" : "productos"})
                </span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Envío</span>
                <span>A calcular</span>
              </div>
            </div>
            <div className="mb-4 flex items-center justify-between sm:mb-6">
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                Total
              </span>
              <span className="text-xl font-bold text-brand-700 sm:text-2xl dark:text-brand-400">
                {formatPrice(total)}
              </span>
            </div>

            {/* En desktop; en mobile se usa la barra fija */}
            <Link href="/checkout" className={`${primaryLink} hidden lg:flex`}>
              Iniciar compra <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link
              href="/productos"
              className="mt-3 block text-center text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
            >
              Seguir comprando
            </Link>
          </div>
        </aside>
      </div>

      {/* Barra fija inferior (solo mobile y tablet) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-3 backdrop-blur lg:hidden dark:border-gray-800 dark:bg-gray-950/95">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <div className="shrink-0">
            <span className="block text-xs text-gray-500 dark:text-gray-400">
              Total
            </span>
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              {formatPrice(total)}
            </span>
          </div>
          <Link href="/checkout" className={primaryLink}>
            Iniciar compra <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}