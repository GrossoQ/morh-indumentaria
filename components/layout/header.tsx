// components/layout/header.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ShoppingCart, User, Menu, X, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeaderSearch } from "./header-search";
import { useCartStore } from "@/lib/store/cart";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useSession, signOut } from "next-auth/react";
import type { LucideIcon } from "lucide-react";

const NAV_LINKS: { href: string; label: string; icon?: LucideIcon }[] = [
  { href: "/", label: "Inicio" },
  { href: "/productos", label: "Todos los productos" },
  { href: "/productos?genero=FEMENINO", label: "Femenino" },
  { href: "/productos?genero=MASCULINO", label: "Masculino" },
  { href: "/productos?genero=UNISEX", label: "Unisex" },
  { href: "/productos?oferta=true", label: "Ofertas 🔥" }
];

export function Header() {
  const { data: session, status } = useSession();
  const isLoggedIn = status === "authenticated";
  const userRole = (session?.user as any)?.role;
  const accountHref = isLoggedIn
    ? (userRole && ["ADMIN", "SELLER", "READONLY"].includes(userRole) ? "/admin" : "/cuenta")
    : "/login";
  const pathname = usePathname();
  const { openCart, getItemCount } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Evita el error de hidratación esperando a que el componente se monte
  useEffect(() => {
    setMounted(true);
  }, []);

  // Cerrar el menú al cambiar de página
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Cerrar el menú con Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const count = mounted ? getItemCount() : 0;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:border-gray-800 dark:bg-gray-950/95 dark:supports-[backdrop-filter]:bg-gray-950/80">
      <div className="container-page flex flex-wrap items-center gap-x-3 gap-y-2 py-2 md:h-20 md:flex-nowrap md:gap-4 md:py-0">
        {/* Logo + nombre */}
        <Link
          href="/"
          className="order-1 flex min-w-0 shrink-0 items-center gap-2"
          onClick={() => setMenuOpen(false)}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white">
            <img
              src="/logo-morh.jpg"
              alt="Logo MORH Indumentaria"
              className="h-full w-full scale-105 object-cover"
            />
          </span>
          <span className="truncate text-base font-black tracking-tighter text-brand-700 min-[400px]:text-lg sm:text-xl md:text-2xl dark:text-brand-400">
            MORH <span className="hidden min-[360px]:inline">Indumentaria</span>
          </span>
        </Link>

        {/* Buscador: 2da fila en mobile, centro en desktop */}
        <div className="order-3 w-full md:order-2 md:w-auto md:flex-1">
          <Suspense
            fallback={
              <div className="h-10 w-full rounded-full bg-gray-100 md:mx-auto md:max-w-2xl dark:bg-gray-800" />
            }
          >
            <HeaderSearch />
          </Suspense>
        </div>

        {/* Acciones */}
        <div className="order-2 ml-auto flex items-center gap-1.5 sm:gap-2 md:order-3 md:ml-0">
          <ThemeToggle />

          <Link href={accountHref} className="hidden md:block">
            <Button
              variant="ghost"
              size="sm"
              className="dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
            >
              <User className="mr-2 h-4 w-4" aria-hidden="true" />
              {isLoggedIn ? (session?.user?.name?.split(" ")[0] || "Mi Cuenta") : "Mi Cuenta"}
            </Button>
          </Link>

          <Button
            variant="primary"
            size="sm"
            className="relative"
            onClick={openCart}
            aria-label={`Abrir carrito${count > 0 ? ` (${count} productos)` : ""}`}
          >
            <ShoppingCart className="h-4 w-4 sm:mr-2" aria-hidden="true" />
            <span className="hidden sm:inline">Carrito</span>
            {mounted && count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-gray-950">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="md:hidden dark:text-gray-300 dark:hover:bg-gray-800"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {/* Menú mobile */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Menú principal"
          className="absolute inset-x-0 top-full max-h-[70vh] overflow-y-auto border-b border-t border-gray-200 bg-white shadow-lg md:hidden dark:border-gray-800 dark:bg-gray-950"
        >
          <ul className="container-page flex flex-col py-2">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-2 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
                  {label}
                </Link>
              </li>
            ))}
            {/* BOTÓN DE CERRAR SESIÓN (si está logueado) */}
            {isLoggedIn && (
              <li>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Cerrar sesión
                </button>
              </li>
            )}
            {/* Mi Cuenta / Cerrar sesión en mobile */}
            {isLoggedIn ? (
              <>
                <li>
                  <Link
                    href={accountHref}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-2 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    <User className="h-4 w-4" aria-hidden="true" />
                    {session?.user?.name?.split(" ")[0] || "Mi Cuenta"}
                  </Link>
                </li>
                <li>
                  <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                  >
                    Cerrar sesión
                  </button>
                </li>
              </>
            ) : (
              <li>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-2 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  <User className="h-4 w-4" aria-hidden="true" />
                  Mi Cuenta
                </Link>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}