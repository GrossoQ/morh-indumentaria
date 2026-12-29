// components/shop/cuenta-nav.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User as UserIcon, Package, MapPin } from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: typeof UserIcon;
  count?: number;
};

export function CuentaNav({
  orderCount,
  addressCount,
}: {
  orderCount: number;
  addressCount: number;
}) {
  const pathname = usePathname();

  const items: NavItem[] = [
    { href: "/cuenta/pedidos", label: "Mis pedidos", icon: Package, count: orderCount },
    { href: "/cuenta", label: "Mis datos", icon: UserIcon },
    { href: "/cuenta/direcciones", label: "Direcciones", icon: MapPin, count: addressCount },
  ];

  const isActive = (href: string) =>
    href === "/cuenta" ? pathname === "/cuenta" : pathname?.startsWith(href);

  return (
    <>
      {/* ===== Desktop: sidebar ===== */}
      <nav
        aria-label="Secciones de mi cuenta"
        className="hidden flex-col gap-1.5 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-3 shadow-sm lg:flex dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
      >
        {items.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex w-full items-center justify-between gap-3 rounded-mimo-md px-4 py-3 transition-colors duration-150 ${
                active
                  ? "bg-mimo-primary text-mimo-on-primary dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark"
                  : "text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="font-label text-label-lg">{item.label}</span>
              </span>
              {typeof item.count === "number" && (
                <span className="font-mono text-mono-sm tabular-nums">
                  {item.count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* ===== Mobile: chips horizontales ===== */}
      <nav
        aria-label="Secciones de mi cuenta"
        className="flex items-center gap-2 overflow-x-auto pb-1 lg:hidden"
      >
        {items.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 font-label text-label-sm transition-colors duration-150 ${
                active
                  ? "bg-mimo-primary text-mimo-on-primary dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark"
                  : "border border-mimo-outline-variant bg-mimo-surface-container-lowest text-mimo-on-surface dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
              }`}
            >
              {item.label}
              {typeof item.count === "number" && ` (${item.count})`}
            </Link>
          );
        })}
      </nav>
    </>
  );
}