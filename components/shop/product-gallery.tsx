// components/shop/product-gallery.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type GalleryImage = { id: string; url: string; alt: string | null };

export function ProductGallery({
  images,
  productName,
}: {
  images: GalleryImage[];
  productName: string;
}) {
  const list: GalleryImage[] =
    images.length > 0
      ? images
      : [{ id: "placeholder", url: "/placeholder.svg", alt: null }];

  const [index, setIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [lightbox, setLightbox] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Si cambian las imágenes (otro producto), volver a la primera
  useEffect(() => {
    setIndex(0);
    scrollRef.current?.scrollTo({ left: 0 });
  }, [images]);

  // Cerrar lightbox con Escape + bloquear scroll del fondo
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, list.length - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [lightbox, list.length]);

  // Mobile: detectar qué imagen está visible al deslizar
  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) setIndex(i);
  };

  const goTo = (i: number) => {
    setIndex(i);
    const el = scrollRef.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  // Desktop: zoom siguiendo el mouse
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: ((e.clientX - left) / width) * 100,
      y: ((e.clientY - top) / height) * 100,
    });
  };

  const active = list[index] ?? list[0];

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* ===== Mobile: carrusel con swipe ===== */}
      <div className="relative md:hidden">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex aspect-square snap-x snap-mandatory overflow-x-auto rounded-2xl border border-gray-200 bg-gray-100 [-ms-overflow-style:none] [scrollbar-width:none] dark:border-gray-800 dark:bg-gray-800/50 [&::-webkit-scrollbar]:hidden"
        >
          {list.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setLightbox(true)}
              aria-label={`Ampliar imagen ${i + 1} de ${list.length}`}
              className="relative aspect-square w-full shrink-0 snap-center"
            >
              <Image
                src={img.url}
                alt={img.alt || productName}
                fill
                unoptimized
                priority={i === 0}
                sizes="100vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>

        {list.length > 1 && (
          <>
            <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
              {index + 1} / {list.length}
            </span>
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
              {list.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Ir a la imagen ${i + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    i === index ? "w-5 bg-brand-600" : "w-2 bg-white/80 ring-1 ring-black/10"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* ===== Desktop: imagen con zoom + miniaturas ===== */}
      <div className="hidden space-y-4 md:block">
        <div
          className="relative aspect-square cursor-zoom-in overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-800/50"
          onMouseEnter={() => setIsZoomed(true)}
          onMouseLeave={() => setIsZoomed(false)}
          onMouseMove={handleMouseMove}
          onClick={() => setLightbox(true)}
        >
          <Image
            src={active.url}
            alt={active.alt || productName}
            fill
            unoptimized
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className={`object-cover transition-transform duration-200 ${
              isZoomed ? "scale-150" : "scale-100"
            }`}
            style={{ transformOrigin: `${mousePos.x}% ${mousePos.y}%` }}
          />
        </div>

        {list.length > 1 && (
          <div className="grid grid-cols-4 gap-2">
            {list.map((img, i) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Ver imagen ${i + 1}`}
                aria-pressed={i === index}
                className={`relative aspect-square overflow-hidden rounded-lg border-2 transition-colors ${
                  i === index
                    ? "border-brand-500 dark:border-brand-400"
                    : "border-transparent hover:border-gray-300 dark:hover:border-gray-600"
                }`}
              >
                <Image
                  src={img.url}
                  alt={img.alt || productName}
                  fill
                  unoptimized
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ===== Pantalla completa ===== */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Imágenes de ${productName}`}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90"
          onClick={() => setLightbox(false)}
        >
          <button
            type="button"
            onClick={() => setLightbox(false)}
            aria-label="Cerrar"
            className="absolute right-3 top-[calc(0.75rem+env(safe-area-inset-top,0px))] flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>

          {list.length > 1 && index > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIndex(index - 1);
              }}
              aria-label="Imagen anterior"
              className="absolute left-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}
          {list.length > 1 && index < list.length - 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIndex(index + 1);
              }}
              aria-label="Imagen siguiente"
              className="absolute right-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}

          <div
            className="relative h-[80vh] w-full max-w-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={active.url}
              alt={active.alt || productName}
              fill
              unoptimized
              sizes="100vw"
              className="object-contain"
            />
          </div>

          {list.length > 1 && (
            <span className="absolute bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] rounded-full bg-black/60 px-3 py-1 text-sm text-white">
              {index + 1} / {list.length}
            </span>
          )}
        </div>
      )}
    </div>
  );
}