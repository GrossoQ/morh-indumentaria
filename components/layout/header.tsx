// components/layout/header.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  ShoppingBag,
  User,
  Menu,
  X,
  LogOut,
  Truck,
  CreditCard,
} from "lucide-react";
import { HeaderSearch } from "./header-search";
import { useCartStore } from "@/lib/store/cart";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useSession, signOut } from "next-auth/react";

const NAV_LINKS: { href: string; label: string }[] = [
  { href: "/productos?genero=FEMENINO", label: "Femenino" },
  { href: "/productos?genero=MASCULINO", label: "Masculino" },
  { href: "/productos?tipo=ESTAMPADO", label: "Estampados" },
  { href: "/productos?tipo=LISO", label: "Lisos" },
  { href: "/productos?oferta=true", label: "Ofertas" },
];

export function Header() {
  const { data: session, status } = useSession();
  const isLoggedIn = status === "authenticated";
  const userRole = (session?.user as any)?.role;
  const accountHref = isLoggedIn
    ? userRole && ["ADMIN", "SELLER", "READONLY"].includes(userRole)
      ? "/admin"
      : "/cuenta"
    : "/login";
  const pathname = usePathname();
  const { openCart, getItemCount } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const count = mounted ? getItemCount() : 0;

  return (
    <>
      {/* ===================================================== */}
      {/* BARRA SUPERIOR DE ENVÍOS Y CUOTAS (fuera del sticky) */}
      {/* ===================================================== */}
      <div className="w-full bg-mimo-primary px-4 py-2 text-mimo-on-primary lg:px-6 dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1 text-center">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4" aria-hidden="true" />
            <span className="font-body text-body-sm">
              <span className="sm:hidden">
                Envíos a todo el país · 6 cuotas sin interés
              </span>
              <span className="hidden sm:inline">
                Envíos a todo el país · Gratis desde $95.000
              </span>
            </span>
          </div>
          <span
            className="hidden text-mimo-primary-container sm:inline dark:text-mimo-primary-container-dark"
            aria-hidden="true"
          >
            |
          </span>
          <div className="hidden items-center gap-2 sm:flex">
            <CreditCard className="h-4 w-4" aria-hidden="true" />
            <span className="font-body text-body-sm">
              Hasta 6 cuotas sin interés con todas las tarjetas
            </span>
          </div>
        </div>
      </div>

      {/* ===================================================== */}
      {/* HEADER PRINCIPAL (sticky, queda pegado arriba) */}
      {/* ===================================================== */}
      <header className="sticky top-0 z-50 w-full border-b border-mimo-outline-variant bg-mimo-surface-container-lowest shadow-sm dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          {/* Fila 1: logo + nav + buscador + acciones (desktop) */}
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:py-3.5 lg:px-6">
            {/* Logo */}
            <Link
              href="/"
              className="flex min-w-0 shrink items-center gap-2 sm:gap-2.5"
              onClick={() => setMenuOpen(false)}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-mimo-primary-container sm:h-10 sm:w-10 dark:bg-mimo-primary-container-dark">
                <img
                  src="/logo-morh.jpg"
                  alt="Logo MORH Indumentaria"
                  className="h-full w-full scale-105 object-cover"
                />
              </span>
              <div className="flex min-w-0 flex-col">
                <span className="truncate font-headline text-body-lg leading-none text-mimo-on-surface sm:text-title-lg dark:text-mimo-on-surface-dark">
                  MORH Indumentaria
                </span>
                <span className="hidden font-body text-label-sm text-mimo-on-surface-variant sm:block dark:text-mimo-on-surface-variant-dark">
                  Indumentaria sanitaria
                </span>
              </div>
            </Link>

            {/* Nav desktop */}
            <nav
              aria-label="Categorías principales"
              className="hidden items-center gap-6 lg:flex"
            >
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="whitespace-nowrap font-label text-label-lg text-mimo-on-surface transition-colors duration-150 hover:text-mimo-primary dark:text-mimo-on-surface-dark dark:hover:text-mimo-primary-dark"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Buscador desktop + acciones */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              <div className="hidden w-48 sm:block lg:w-64">
                <Suspense
                  fallback={
                    <div className="h-10 w-full rounded-full bg-mimo-surface-container-low dark:bg-mimo-surface-container-low-dark" />
                  }
                >
                  <HeaderSearch />
                </Suspense>
              </div>

              <ThemeToggle />

              <Link href={accountHref} className="hidden lg:block">
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest text-mimo-on-surface transition-colors duration-150 hover:bg-mimo-primary-container hover:text-mimo-on-primary-container dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-primary-container-dark dark:hover:text-mimo-on-primary-container-dark"
                  aria-label={
                    isLoggedIn
                      ? `Mi cuenta (${session?.user?.name?.split(" ")[0] || ""})`
                      : "Mi cuenta"
                  }
                >
                  <User className="h-5 w-5" aria-hidden="true" />
                </button>
              </Link>

              {/* Carrito */}
              <button
                type="button"
                onClick={openCart}
                aria-label={`Abrir carrito${count > 0 ? ` (${count} productos)` : ""}`}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest text-mimo-on-surface transition-colors duration-150 hover:bg-mimo-primary-container hover:text-mimo-on-primary-container sm:h-11 sm:w-11 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-primary-container-dark dark:hover:text-mimo-on-primary-container-dark"
              >
                <ShoppingBag
                  className="h-4 w-4 sm:h-5 sm:w-5"
                  aria-hidden="true"
                />
                {mounted && count > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-1 -top-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-mimo-tertiary px-1.5 tabular-nums dark:bg-mimo-tertiary-dark"
                  >
                    <span className="font-body text-label-sm text-mimo-on-tertiary dark:text-mimo-on-tertiary-dark">
                      {count > 99 ? "99+" : count}
                    </span>
                  </span>
                )}
              </button>

              {/* Hamburguesa mobile */}
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={menuOpen}
                aria-controls="mobile-nav"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-mimo-surface-container-low text-mimo-on-surface sm:h-11 sm:w-11 lg:hidden dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark"
              >
                {menuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

        {/* Fila 2: buscador + chips de categorías (mobile) */}
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 pb-2.5 sm:hidden lg:px-6">
          <div className="w-full">
            <Suspense
              fallback={
                <div className="h-10 w-full rounded-full bg-mimo-surface-container-low dark:bg-mimo-surface-container-low-dark" />
              }
            >
              <HeaderSearch />
            </Suspense>
          </div>
          <nav
            aria-label="Categorías rápidas"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="whitespace-nowrap rounded-full bg-mimo-surface-container-low px-3 py-1 font-label text-label-sm text-mimo-on-surface dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Menú desplegable mobile */}
        {menuOpen && (
          <nav
            id="mobile-nav"
            aria-label="Menú principal"
            className="absolute inset-x-0 top-full max-h-[70vh] overflow-y-auto border-b border-t border-mimo-outline-variant bg-mimo-surface-container-lowest shadow-lg lg:hidden dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
          >
            <ul className="mx-auto flex max-w-7xl flex-col px-4 py-2 lg:px-6">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-2 py-3 font-label text-label-lg text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              {isLoggedIn ? (
                <>
                  <li>
                    <Link
                      href={accountHref}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-2 py-3 font-label text-label-lg text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
                    >
                      <User className="h-4 w-4" aria-hidden="true" />
                      {session?.user?.name?.split(" ")[0] || "Mi Cuenta"}
                    </Link>
                  </li>
                  <li>
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left font-label text-label-lg text-mimo-error hover:bg-mimo-error-container dark:text-mimo-error-dark dark:hover:bg-mimo-error-container-dark"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Cerrar sesión
                    </button>
                  </li>
                </>
              ) : (
                <li>
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-2 py-3 font-label text-label-lg text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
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
    </>
  );
}