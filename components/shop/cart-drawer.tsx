// components/shop/cart-drawer.tsx
"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const qtyBtn =
  "flex h-10 w-10 items-center justify-center text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-300 dark:hover:bg-gray-800";

export function CartDrawer() {
  const { isOpen, closeCart, items, removeItem, updateQuantity, getTotal } =
    useCartStore();

  // Escape para cerrar + bloquear scroll del fondo
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCart();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Fondo oscuro */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        className="relative flex h-dvh max-h-dvh w-full flex-col bg-white shadow-xl animate-in slide-in-from-right sm:max-w-md dark:border-l dark:border-gray-800 dark:bg-gray-950"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
            <ShoppingBag className="h-5 w-5" aria-hidden="true" /> Tu carrito
          </h2>
          <button
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-300"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-gray-500 dark:text-gray-400">
              <ShoppingBag
                className="mb-4 h-12 w-12 text-gray-300 dark:text-gray-600"
                aria-hidden="true"
              />
              <p>Tu carrito está vacío.</p>
              <Button
                variant="outline"
                className="mt-4 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
                onClick={closeCart}
              >
                Seguir comprando
              </Button>
            </div>
          ) : (
            <ul className="space-y-4">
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
                    className="flex gap-3 border-b border-gray-100 pb-4 last:border-0 dark:border-gray-800"
                  >
                    {/* Imagen */}
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-50 sm:h-24 sm:w-24 dark:border-gray-800 dark:bg-gray-800">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          sizes="96px"
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-gray-400 dark:text-gray-600">
                          Sin foto
                        </div>
                      )}
                    </div>

                    {/* Detalles */}
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="line-clamp-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
                          {item.title}
                        </h3>
                        <button
                          onClick={() => removeItem(item.id)}
                          aria-label={`Quitar ${item.title}`}
                          className="-mr-2 -mt-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 dark:text-gray-500 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                        Color: {item.color}
                      </p>
                      {sizes && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {sizes}
                        </p>
                      )}

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div>
                          <span className="block font-bold text-gray-900 dark:text-white">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                          {item.quantity > 1 && (
                            <span className="block text-xs text-gray-400 dark:text-gray-500">
                              {formatPrice(item.price)} c/u
                            </span>
                          )}
                        </div>

                        {/* Controles de cantidad */}
                        <div className="flex items-center overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            aria-label="Restar una unidad"
                            className={qtyBtn}
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span
                            className="w-8 text-center text-sm font-medium text-gray-900 dark:text-white"
                            aria-live="polite"
                          >
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            aria-label="Sumar una unidad"
                            className={qtyBtn}
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer (total y checkout) */}
        {items.length > 0 && (
          <div className="shrink-0 border-t border-gray-200 bg-gray-50 p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-3 flex items-center justify-between sm:mb-4">
              <span className="text-gray-600 dark:text-gray-400">Total:</span>
              <span className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">
                {formatPrice(getTotal())}
              </span>
            </div>

            <div className="space-y-2">
              <Link
                href="/checkout"
                onClick={closeCart}
                className="btn-primary flex h-12 w-full items-center justify-center text-base"
              >
                Iniciar compra
              </Link>
              <Link
                href="/carrito"
                onClick={closeCart}
                className="flex h-12 w-full items-center justify-center rounded-lg border border-gray-300 bg-white text-base font-medium text-gray-800 hover:bg-gray-50 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Ver carrito completo
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}