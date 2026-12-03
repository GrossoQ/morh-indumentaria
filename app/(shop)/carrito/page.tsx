// app/(shop)/carrito/page.tsx
"use client";

import { useCartStore } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { Trash2, Plus, Minus, ArrowRight } from "lucide-react";

export default function CartPage() {
  const { items, removeItem, updateQuantity, getTotal } = useCartStore();

  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4 dark:text-white">Tu carrito está vacío</h1>
        <p className="text-gray-500 mb-8 dark:text-gray-400">¿No sabés qué llevar? Mirá nuestro catálogo.</p>
        <Link href="/productos">
          <Button size="lg">Ver productos</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 dark:text-white">Tu Carrito</h1>
      
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Lista de productos */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.id} className="card p-4 flex gap-4 dark:border-gray-800 dark:bg-gray-900">
              <div className="relative h-28 w-28 flex-shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-800">
                {item.imageUrl ? (
                  <Image src={item.imageUrl} alt={item.title} fill className="object-cover" unoptimized />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-gray-400 dark:text-gray-600">Sin foto</div>
                )}
              </div>
              
              <div className="flex flex-1 flex-col">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1 dark:text-gray-400">Color: {item.color}</p>
                    {item.jacketSize && <p className="text-sm text-gray-500 dark:text-gray-400">Chaqueta: {item.jacketSize}</p>}
                    {item.pantsSize && <p className="text-sm text-gray-500 dark:text-gray-400">Pantalón: {item.pantsSize}</p>}
                    {item.capSize && <p className="text-sm text-gray-500 dark:text-gray-400">Cofia: {item.capSize}</p>}
                  </div>
                  <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400">
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
                
                <div className="mt-auto flex items-center justify-between pt-4">
                  <div className="flex items-center gap-2 border border-gray-300 rounded-lg dark:border-gray-700">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-2 hover:bg-gray-100 rounded-l-lg dark:hover:bg-gray-800 dark:text-gray-300">
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center font-medium dark:text-white">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-2 hover:bg-gray-100 rounded-r-lg dark:hover:bg-gray-800 dark:text-gray-300">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="text-xl font-bold text-gray-900 dark:text-white">{formatPrice(item.price * item.quantity)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Resumen de compra */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="text-xl font-bold text-gray-900 mb-4 dark:text-white">Resumen de compra</h2>
            <div className="space-y-3 text-sm text-gray-600 mb-6 border-b border-gray-200 pb-6 dark:border-gray-800 dark:text-gray-400">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(getTotal())}</span>
              </div>
              <div className="flex justify-between">
                <span>Envío</span>
                <span>A calcular</span>
              </div>
            </div>
            <div className="flex justify-between items-center mb-6">
              <span className="text-lg font-bold dark:text-white">Total</span>
              <span className="text-2xl font-bold text-brand-700 dark:text-brand-400">{formatPrice(getTotal())}</span>
            </div>
            <Link href="/checkout">
              <Button size="lg" className="w-full">
                Iniciar compra <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}