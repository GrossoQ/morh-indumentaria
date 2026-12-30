// app/(shop)/carrito/page.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils";

const qtyBtn =
  "flex h-8 w-8 items-center justify-center rounded-full text-mimo-on-surface hover:bg-mimo-surface-container disabled:cursor-not-allowed disabled:opacity-40 dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-dark";

export default function CartPage() {
  const { items, removeItem, updateQuantity, getTotal } = useCartStore();

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="container-page py-8 sm:py-12">
        <div className="mb-6 h-8 w-40 animate-pulse rounded-full bg-mimo-surface-container dark:bg-mimo-surface-container-dark" />
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-mimo-lg bg-mimo-surface-container-low dark:bg-mimo-surface-container-low-dark"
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
          className="mb-4 h-14 w-14 text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
          aria-hidden="true"
        />
        <h1 className="mb-2 font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
          Tu carrito está vacío
        </h1>
        <p className="mb-6 font-body text-body-md text-mimo-on-surface-variant sm:mb-8 dark:text-mimo-on-surface-variant-dark">
          ¿No sabés qué llevar? Mirá nuestro catálogo.
        </p>
        <Link href="/productos" className="mimo-btn-primary h-12 sm:w-auto sm:px-8">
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
    <div className="container-page py-6 pb-28 sm:py-12 lg:pb-12">
      <div className="mb-5 flex items-center justify-between gap-3 sm:mb-8">
        <h1 className="font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
          Tu carrito
        </h1>
        <button
          type="button"
          onClick={handleClear}
          className="font-body text-body-sm text-mimo-on-surface-variant hover:text-mimo-error hover:underline dark:text-mimo-on-surface-variant-dark dark:hover:text-mimo-error-dark"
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
                className="flex gap-3 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-3 shadow-mimo sm:gap-4 sm:p-4 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low sm:h-28 sm:w-28 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark">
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
                    <div className="flex h-full items-center justify-center font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      Sin foto
                    </div>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="line-clamp-2 font-headline text-body-md text-mimo-on-surface sm:text-title-md dark:text-mimo-on-surface-dark">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 font-body text-label-sm text-mimo-on-surface-variant sm:text-body-sm dark:text-mimo-on-surface-variant-dark">
                        Color: {item.color}
                      </p>
                      {sizes && (
                        <p className="font-body text-label-sm text-mimo-on-surface-variant sm:text-body-sm dark:text-mimo-on-surface-variant-dark">
                          {sizes}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Quitar ${item.title}`}
                      className="-mr-2 -mt-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-mimo-on-surface-variant hover:bg-mimo-error-container hover:text-mimo-error dark:text-mimo-on-surface-variant-dark dark:hover:bg-mimo-error-container-dark dark:hover:text-mimo-error-dark"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                    <div className="inline-flex items-center gap-2 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-1.5 py-0.5 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label="Restar una unidad"
                        className={qtyBtn}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span
                        className="min-w-4 text-center font-mono text-body-sm tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark"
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
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <span className="block font-headline text-title-md tabular-nums text-mimo-on-surface sm:text-title-lg dark:text-mimo-on-surface-dark">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                      {item.quantity > 1 && (
                        <span className="block font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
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

        {/* Resumen de compra */}
        <aside className="lg:col-span-1">
          <div className="rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo sm:p-6 lg:sticky lg:top-24 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
            <h2 className="mb-4 font-headline text-title-lg text-mimo-on-surface sm:text-headline-md dark:text-mimo-on-surface-dark">
              Resumen de compra
            </h2>
            <div className="mb-4 space-y-3 border-b border-mimo-outline-variant pb-4 font-body text-body-sm text-mimo-on-surface-variant sm:mb-6 sm:pb-6 dark:border-mimo-outline-variant-dark dark:text-mimo-on-surface-variant-dark">
              <div className="flex justify-between gap-2">
                <span>
                  Subtotal ({count} {count === 1 ? "producto" : "productos"})
                </span>
                <span className="tabular-nums">{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Envío</span>
                <span>A calcular</span>
              </div>
            </div>
            <div className="mb-4 flex items-center justify-between sm:mb-6">
              <span className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                Total
              </span>
              <span className="font-headline text-headline-md tabular-nums text-mimo-primary sm:text-headline-lg dark:text-mimo-primary-dark">
                {formatPrice(total)}
              </span>
            </div>

            <Link href="/checkout" className="mimo-btn-primary hidden h-12 w-full lg:inline-flex">
              Iniciar compra <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/productos"
              className="mt-3 block text-center font-label text-label-lg text-mimo-primary hover:underline dark:text-mimo-primary-dark"
            >
              Seguir comprando
            </Link>
          </div>
        </aside>
      </div>

      {/* Barra fija inferior (mobile/tablet) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-mimo-outline-variant bg-mimo-surface-container-lowest/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-3 backdrop-blur lg:hidden dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark/95">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <div className="shrink-0">
            <span className="block font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              Total
            </span>
            <span className="font-headline text-title-lg tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
              {formatPrice(total)}
            </span>
          </div>
          <Link href="/checkout" className="mimo-btn-primary h-11 flex-1">
            Iniciar compra <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}