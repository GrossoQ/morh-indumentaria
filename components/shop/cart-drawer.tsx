// components/shop/cart-drawer.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag, Truck, ArrowRight } from "lucide-react";
import { useCartStore } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils";

const FREE_SHIPPING_THRESHOLD = 95000;

const qtyBtn =
  "flex h-6 w-6 items-center justify-center rounded-full text-mimo-on-surface hover:bg-mimo-surface-container disabled:cursor-not-allowed disabled:opacity-40 dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-dark";

export function CartDrawer() {
  const { isOpen, closeCart, items, removeItem, updateQuantity, getTotal, getItemCount } =
    useCartStore();

  // Para animar la salida, mantenemos el drawer montado un rato después de cerrar
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      // Esperamos un frame para que el navegador pinte el estado inicial (fuera de pantalla)
      // y recién ahí aplicamos el estado final para que aníme.
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => cancelAnimationFrame(raf);
    } else {
      setVisible(false);
      const t = setTimeout(() => setMounted(false), 300);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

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

  if (!mounted) return null;

  const total = getTotal();
  const count = getItemCount();
  const transferPrice = Math.round(total * 0.85);
  const installmentAmount = Math.round(total / 6);
  const diff = FREE_SHIPPING_THRESHOLD - total;
  const pct = Math.min(100, Math.round((total / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <div
      className={`fixed inset-0 z-[100] flex justify-end transition-opacity duration-300 ${
        isOpen ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        className={`relative flex h-dvh max-h-dvh w-full max-w-sm flex-col bg-mimo-surface-container-lowest shadow-xl transition-transform sm:max-w-md dark:bg-mimo-surface-container-lowest-dark ${
          visible
            ? "translate-x-0 duration-300 ease-out"
            : "translate-x-full duration-300 ease-in"
        }`}
      >
        {/* ===== Cabecera + barra de envío ===== */}
        <div className="flex shrink-0 flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-mimo-outline-variant px-4 py-3.5 sm:px-6 dark:border-mimo-outline-variant-dark">
            <div className="flex items-center gap-2">
              <ShoppingBag
                className="h-5 w-5 text-mimo-primary dark:text-mimo-primary-dark"
                aria-hidden="true"
              />
              <h2 className="font-headline text-headline-lg-mobile text-mimo-on-surface tabular-nums sm:text-headline-lg dark:text-mimo-on-surface-dark">
                Tu carrito ({count})
              </h2>
            </div>
            <button
              onClick={closeCart}
              aria-label="Cerrar carrito"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-mimo-outline-variant bg-mimo-surface-container-low text-mimo-on-surface hover:bg-mimo-surface-container transition-colors duration-150 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {items.length > 0 && (
            <div className="flex flex-col gap-1.5 border-b border-mimo-outline-variant bg-mimo-secondary-container/40 px-4 py-3 sm:gap-2 sm:px-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-secondary-container-dark/40">
              <div className="flex items-center gap-2 text-mimo-on-secondary-container dark:text-mimo-on-secondary-container-dark">
                <Truck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <p className="font-body text-label-sm tabular-nums sm:text-body-sm">
                  {diff > 0
                    ? `¡Te faltan ${formatPrice(diff)} para envío gratis!`
                    : "¡Genial! Ya tenés envío gratis a todo el país"}
                </p>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
                <div
                  className="h-full rounded-full bg-mimo-secondary transition-all duration-300 dark:bg-mimo-secondary-dark"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* ===== Items ===== */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 py-12 text-center">
              <ShoppingBag
                className="h-12 w-12 text-mimo-primary dark:text-mimo-primary-dark"
                aria-hidden="true"
              />
              <h3 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                Tu carrito está vacío
              </h3>
              <p className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                Elegí tu ambo favorito para empezar.
              </p>
              <Link
                href="/productos"
                onClick={closeCart}
                className="mimo-btn-primary mt-2"
              >
                Explorar catálogo
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-3 px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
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
                    className="flex items-start gap-3 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-low p-3 sm:gap-3.5 sm:p-3.5 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark"
                  >
                    <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-lowest sm:h-24 sm:w-20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          sizes="80px"
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                          Sin foto
                        </div>
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="line-clamp-2 font-headline text-body-md leading-snug text-mimo-on-surface sm:text-title-md dark:text-mimo-on-surface-dark">
                          {item.title}
                        </h3>
                        <button
                          onClick={() => removeItem(item.id)}
                          aria-label={`Quitar ${item.title}`}
                          className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-mimo-on-surface-variant hover:bg-mimo-surface-container hover:text-mimo-tertiary dark:text-mimo-on-surface-variant-dark dark:hover:bg-mimo-surface-container-dark dark:hover:text-mimo-tertiary-dark"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                        Color: {item.color}
                        {sizes && ` · ${sizes}`}
                      </p>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="inline-flex items-center gap-2 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-1.5 py-0.5 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
                          <button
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
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            aria-label="Sumar una unidad"
                            className={qtyBtn}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="font-headline text-title-md tabular-nums text-mimo-primary dark:text-mimo-primary-dark">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* ===== Footer ===== */}
        {items.length > 0 && (
          <div className="flex shrink-0 flex-col gap-3 border-t border-mimo-outline-variant bg-mimo-surface-container-low px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:px-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                  Subtotal
                </span>
                <span className="font-headline text-headline-lg-mobile tabular-nums text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
                  {formatPrice(total)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-body text-label-sm text-mimo-secondary dark:text-mimo-secondary-dark">
                  Con transferencia (15% OFF)
                </span>
                <span className="font-headline text-body-md tabular-nums text-mimo-secondary dark:text-mimo-secondary-dark">
                  {formatPrice(transferPrice)}
                </span>
              </div>

              <p className="font-body text-label-sm tabular-nums text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                O hasta 6 cuotas sin interés de {formatPrice(installmentAmount)}
              </p>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="mimo-btn-primary h-12 w-full"
            >
              <span>Finalizar compra</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/productos"
              onClick={closeCart}
              className="w-full py-1 text-center font-label text-body-sm text-mimo-primary underline hover:opacity-80 dark:text-mimo-primary-dark"
            >
              Seguir comprando
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}