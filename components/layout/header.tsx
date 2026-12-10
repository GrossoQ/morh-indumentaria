// components/layout/header.tsx
"use client";

import Link from "next/link";
import { ShoppingCart, User, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeaderSearch } from "./header-search";
import { useCartStore } from "@/lib/store/cart";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function Header() {
  const { openCart, getItemCount } = useCartStore();
  const [mounted, setMounted] = useState(false);

  // Evita el error de hidratación esperando a que el componente se monte
  useEffect(() => {
    setMounted(true);
  }, []);

  const count = mounted ? getItemCount() : 0;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:border-gray-800 dark:bg-gray-950/95 dark:supports-[backdrop-filter]:bg-gray-950/80">
      <div className="container-page flex h-20 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="h-9 w-9 rounded-full overflow-hidden bg-white flex items-center justify-center shrink-0">
            <img
              src="/logo-morh.jpg"
              alt="Logo MORH Indumentaria"
              className="h-full w-full object-cover scale-105"
            />
          </span>
        </Link>
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl font-black tracking-tighter text-brand-700 dark:text-brand-400">
            MORH Indumentaria
          </span>
        </Link>

        <HeaderSearch />

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login">
            <Button variant="ghost" size="sm" className="hidden md:flex dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white">
              <User className="mr-2 h-4 w-4" />
              Mi Cuenta
            </Button>
          </Link>
          
          <Button variant="primary" size="sm" className="relative" onClick={openCart}>
            <ShoppingCart className="mr-2 h-4 w-4" />
            Carrito
            {mounted && count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </Button>

          <Button variant="ghost" size="sm" className="md:hidden dark:text-gray-300 dark:hover:bg-gray-800">
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}