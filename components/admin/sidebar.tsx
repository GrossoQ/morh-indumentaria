// components/admin/sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingCart,
  RotateCcw,
  Users,
  Tag,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Store,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const menuItems = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Productos", href: "/admin/productos", icon: Package },
  { name: "Stock", href: "/admin/stock", icon: Layers, badgeKey: "lowStock" as const },
  { name: "Pedidos", href: "/admin/pedidos", icon: ShoppingCart, badgeKey: "pendingOrders" as const },
  { name: "Devoluciones", href: "/admin/devoluciones", icon: RotateCcw, badgeKey: "activeReturns" as const },
  { name: "Clientes", href: "/admin/clientes", icon: Users },
  { name: "Promociones", href: "/admin/promociones", icon: Tag },
  { name: "Reportes", href: "/admin/reportes", icon: BarChart3 },
  { name: "Configuración", href: "/admin/configuracion", icon: Settings },
];

type BadgeCounts = {
  lowStock?: number;
  pendingOrders?: number;
  activeReturns?: number;
};

function SidebarContent({
  pathname,
  onNavigate,
  isCollapsed,
  badges,
}: {
  pathname: string;
  onNavigate?: () => void;
  isCollapsed?: boolean;
  badges?: BadgeCounts;
}) {
  return (
    <>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {menuItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/admin" && pathname.startsWith(item.href));
          const Icon = item.icon;
          const badgeValue =
            item.badgeKey && badges ? badges[item.badgeKey] : undefined;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onNavigate}
              title={isCollapsed ? item.name : undefined}
              className={cn(
                "flex items-center gap-3 rounded-mimo-md px-3 py-2.5 font-label text-label-lg transition-colors duration-150",
                isCollapsed && "justify-center px-2",
                isActive
                  ? "bg-mimo-primary text-mimo-on-primary dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark"
                  : "text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              {!isCollapsed && <span className="flex-1">{item.name}</span>}
              {!isCollapsed && typeof badgeValue === "number" && badgeValue > 0 && (
                <span className="rounded-full bg-mimo-tertiary px-2 py-0.5 font-body text-label-sm tabular-nums text-mimo-on-tertiary dark:bg-mimo-tertiary-dark dark:text-mimo-on-tertiary-dark">
                  {badgeValue}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div
        className={cn(
          "border-t border-mimo-outline-variant p-3 dark:border-mimo-outline-variant-dark",
          isCollapsed && "px-2"
        )}
      >
        {!isCollapsed && (
          <div className="mb-2 flex items-center justify-between px-3">
            <span className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              Tema
            </span>
            <ThemeToggle />
          </div>
        )}
        <Link
          href="/"
          title={isCollapsed ? "Ver tienda" : undefined}
          className={cn(
            "flex w-full items-center gap-3 rounded-mimo-md px-3 py-2.5 font-label text-label-lg text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark",
            isCollapsed && "justify-center px-2"
          )}
        >
          <Store className="h-5 w-5 shrink-0" aria-hidden="true" />
          {!isCollapsed && <span>Ver tienda</span>}
        </Link>
        <button
          onClick={async () => {
            await signOut({ redirect: false });
            window.location.href = "/";
          }}
          title={isCollapsed ? "Cerrar sesión" : undefined}
          className={cn(
            "flex w-full items-center gap-3 rounded-mimo-md px-3 py-2.5 font-label text-label-lg text-mimo-error hover:bg-mimo-error-container dark:text-mimo-error-dark dark:hover:bg-mimo-error-container-dark",
            isCollapsed && "justify-center px-2"
          )}
        >
          <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
          {!isCollapsed && <span>Cerrar sesión</span>}
        </button>
      </div>
    </>
  );
}

export function Sidebar({ badges }: { badges?: BadgeCounts } = {}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <>
      {/* ===== Header mobile ===== */}
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-mimo-outline-variant bg-mimo-surface-container-lowest px-4 md:hidden dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
        <Link
          href="/admin"
          className="flex min-w-0 items-center gap-2"
          onClick={() => setOpen(false)}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-mimo-primary-container dark:bg-mimo-primary-container-dark">
            <img
              src="/logo-morh.jpg"
              alt="Logo MORH"
              className="h-full w-full scale-105 object-cover"
            />
          </span>
          <span className="truncate font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
            MORH Admin
          </span>
        </Link>
        <button
          onClick={() => setOpen(true)}
          aria-label="Abrir menú"
          className="rounded-full p-2 text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* ===== Drawer mobile ===== */}
      <div
        className={cn(
          "fixed inset-0 z-50 transition-[visibility] duration-300 md:hidden",
          open ? "visible" : "invisible pointer-events-none"
        )}
        aria-hidden={!open}
      >
        <div
          onClick={() => setOpen(false)}
          className={cn(
            "absolute inset-0 bg-black/50 transition-opacity duration-300 ease-out",
            open ? "opacity-100" : "opacity-0"
          )}
        />
        <aside
          className={cn(
            "absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-mimo-outline-variant bg-mimo-surface-container-lowest shadow-xl transition-transform duration-300 ease-out dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark",
            open ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="flex h-14 items-center justify-between border-b border-mimo-outline-variant px-4 dark:border-mimo-outline-variant-dark">
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-mimo-primary-container dark:bg-mimo-primary-container-dark">
                <img
                  src="/logo-morh.jpg"
                  alt="Logo MORH"
                  className="h-full w-full scale-105 object-cover"
                />
              </span>
              <span className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                MORH Admin
              </span>
            </Link>
            <button
              onClick={() => setOpen(false)}
              aria-label="Cerrar menú"
              className="rounded-full p-2 text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <SidebarContent
            pathname={pathname}
            onNavigate={() => setOpen(false)}
            badges={badges}
          />
        </aside>
      </div>

      {/* ===== Sidebar desktop ===== */}
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-mimo-outline-variant bg-mimo-surface-container-lowest transition-all duration-300 md:flex dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark",
          collapsed ? "w-20" : "w-64"
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b border-mimo-outline-variant dark:border-mimo-outline-variant-dark",
            collapsed ? "justify-center px-2" : "justify-between px-6"
          )}
        >
          {!collapsed && (
            <Link href="/admin" className="flex items-center gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-mimo-primary-container dark:bg-mimo-primary-container-dark">
                <img
                  src="/logo-morh.jpg"
                  alt="Logo MORH"
                  className="h-full w-full scale-105 object-cover"
                />
              </span>
              <div className="flex flex-col">
                <span className="font-headline text-title-md leading-none text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  MORH
                </span>
                <span className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                  Panel Admin
                </span>
              </div>
            </Link>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="rounded-full p-2 text-mimo-on-surface-variant hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-variant-dark dark:hover:bg-mimo-surface-container-low-dark"
            title={collapsed ? "Expandir menú" : "Colapsar menú"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-5 w-5" />
            ) : (
              <PanelLeftClose className="h-5 w-5" />
            )}
          </button>
        </div>
        <SidebarContent
          pathname={pathname}
          isCollapsed={collapsed}
          badges={badges}
        />
      </aside>
    </>
  );
}