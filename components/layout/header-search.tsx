// components/layout/header-search.tsx
"use client";

import { Search, X } from "lucide-react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";

export function HeaderSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const urlQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(urlQuery);

  // Mantiene el input sincronizado con la URL (sin pisar mientras el usuario escribe)
  useEffect(() => {
    if (document.activeElement !== inputRef.current) {
      setQuery(urlQuery);
    }
  }, [urlQuery]);

  // Búsqueda en tiempo real con debounce (300ms) solo en /productos
  useEffect(() => {
    if (pathname !== "/productos") return;
    const q = query.trim();
    if (q === urlQuery) return;

    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("page");
      if (q) params.set("q", q);
      else params.delete("q");

      const qs = params.toString();
      router.replace(qs ? `/productos?${qs}` : "/productos", { scroll: false });
    }, 300);

    return () => clearTimeout(timer);
  }, [query, urlQuery, pathname, router, searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    const params =
      pathname === "/productos"
        ? new URLSearchParams(searchParams.toString())
        : new URLSearchParams();

    params.delete("page");
    if (q) params.set("q", q);
    else params.delete("q");

    const qs = params.toString();
    router.push(qs ? `/productos?${qs}` : "/productos", { scroll: false });
    inputRef.current?.blur(); // cierra el teclado en mobile
  };

  const handleClear = () => {
    setQuery("");
    if (pathname === "/productos" && urlQuery) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("q");
      params.delete("page");
      const qs = params.toString();
      router.replace(qs ? `/productos?${qs}` : "/productos", { scroll: false });
    }
    inputRef.current?.focus();
  };

  return (
    <form
      onSubmit={handleSearch}
      role="search"
      className="relative w-full md:mx-auto md:max-w-2xl"
    >
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 dark:text-gray-500"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        type="search"
        name="q"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        enterKeyHint="search"
        autoComplete="off"
        aria-label="Buscar productos"
        placeholder="Buscá por modelo..."
        className="w-full appearance-none rounded-full border border-gray-300 bg-gray-50 py-2.5 pl-10 pr-10 text-base focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 sm:text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500 dark:focus:bg-gray-800 [&::-webkit-search-cancel-button]:hidden"
      />
      {query && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Borrar búsqueda"
          className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-600 dark:text-gray-500 dark:hover:bg-gray-700 dark:hover:text-gray-300"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </form>
  );
}