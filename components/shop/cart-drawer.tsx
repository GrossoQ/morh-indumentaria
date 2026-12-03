// components/shop/cart-drawer.tsx
"use client";

import { useCartStore } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

export function CartDrawer() {
  const { isOpen, closeCart, items, removeItem, updateQuantity, getTotal } = useCartStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Fondo oscuro */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeCart} />
      
      {/* Panel */}
      // En components/shop/cart-drawer.tsx, la línea del panel:
    <div className="relative flex h-full w-full max-w-md flex-col bg-white shadow-xl animate-in slide-in-from-right dark:bg-gray-800 dark:border-l dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-800">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 dark:text-white">
            <ShoppingBag className="h-5 w-5" /> Tu Carrito
          </h2>
          <button onClick={closeCart} className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4">
              {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-gray-500 dark:text-gray-400">
              <ShoppingBag className="h-12 w-12 text-gray-300 mb-4 dark:text-gray-600" />
              <p>Tu carrito está vacío.</p>
              <Button 
                variant="outline" 
                className="mt-4 dark:border-gray-700 dark:text-gray-300 dark:bg-transparent dark:hover:bg-gray-800" 
                onClick={closeCart}
              >
                Seguir comprando
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 border-b border-gray-100 pb-4 dark:border-gray-800">
                  {/* Imagen */}
                  <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-800">
                    {item.imageUrl ? (
                      <Image src={item.imageUrl} alt={item.title} fill className="object-cover" unoptimized />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-400 text-xs dark:text-gray-600">Sin foto</div>
                    )}
                  </div>

                  {/* Detalles */}
                  <div className="flex flex-1 flex-col">
                    <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 dark:text-gray-100">{item.title}</h3>
                    <p className="text-xs text-gray-500 mt-1 dark:text-gray-400">Color: {item.color}</p>
                    {item.jacketSize && <p className="text-xs text-gray-500 dark:text-gray-400">Chaqueta: {item.jacketSize}</p>}
                    {item.pantsSize && <p className="text-xs text-gray-500 dark:text-gray-400">Pantalón: {item.pantsSize}</p>}
                    {item.capSize && <p className="text-xs text-gray-500 dark:text-gray-400">Cofia: {item.capSize}</p>}
                    
                    <div className="mt-auto flex items-center justify-between">
                      <span className="font-bold text-gray-900 dark:text-white">{formatPrice(item.price * item.quantity)}</span>
                      
                      {/* Controles de cantidad */}
                      <div className="flex items-center gap-2 border border-gray-200 rounded-lg dark:border-gray-700">
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 text-gray-500 hover:bg-gray-100 rounded-l-lg dark:text-gray-400 dark:hover:bg-gray-800">
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-6 text-center text-sm dark:text-white">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 text-gray-500 hover:bg-gray-100 rounded-r-lg dark:text-gray-400 dark:hover:bg-gray-800">
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Eliminar */}
                  <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 self-start dark:text-gray-500 dark:hover:text-red-400">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer (Total y Checkout) */}
        {items.length > 0 && (
          <div className="border-t border-gray-200 p-4 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-600 dark:text-gray-400">Total:</span>
              <span className="text-2xl font-bold text-gray-900 dark:text-white">{formatPrice(getTotal())}</span>
            </div>
            
            <Link href="/checkout" onClick={closeCart}>
              <Button size="lg" className="w-full mb-2">
                Iniciar compra
              </Button>
            </Link>

            {/* NUEVO BOTÓN: VER CARRITO COMPLETO */}
            <Link href="/carrito" onClick={closeCart}>
              <Button variant="outline" size="lg" className="w-full dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:bg-transparent">
                Ver carrito completo
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}