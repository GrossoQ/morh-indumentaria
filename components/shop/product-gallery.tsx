// components/shop/product-gallery.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, Sparkles } from "lucide-react";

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

  useEffect(() => {
    setIndex(0);
    scrollRef.current?.scrollTo({ left: 0 });
  }, [images]);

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

  const goTo = (i: number) => {
    setIndex(i);
    const el = scrollRef.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: ((e.clientX - left) / width) * 100,
      y: ((e.clientY - top) / height) * 100,
    });
  };

  const active = list[index] ?? list[0];

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:gap-4">
      {/* ===== Miniaturas: columna en desktop, grid 4 cols en mobile ===== */}
      {list.length > 1 && (
        <div
          role="tablist"
          aria-label="Vistas del producto"
          className="grid shrink-0 grid-cols-4 gap-2 sm:flex sm:w-20 sm:flex-col sm:gap-3"
        >
          {list.map((img, i) => (
            <button
              key={img.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Ver imagen ${i + 1}`}
              onClick={() => goTo(i)}
              className={`relative aspect-[4/5] overflow-hidden rounded-mimo-sm border-2 bg-mimo-surface-container-low transition-colors sm:aspect-[5/6] dark:bg-mimo-surface-container-low-dark ${
                i === index
                  ? "border-mimo-primary dark:border-mimo-primary-dark"
                  : "border-mimo-outline-variant hover:border-mimo-primary dark:border-mimo-outline-variant-dark dark:hover:border-mimo-primary-dark"
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt || productName}
                fill
                unoptimized
                sizes="(min-width: 640px) 80px, 25vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* ===== Imagen principal ===== */}
      <div className="relative min-w-0 flex-1">
        <div
          className="relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-low shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark"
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
            sizes="(min-width: 1024px) 55vw, 100vw"
            className={`object-cover transition-transform duration-200 ${
              isZoomed ? "scale-150" : "scale-100"
            }`}
            style={{ transformOrigin: `${mousePos.x}% ${mousePos.y}%` }}
          />

          {/* Badge "Estampado original" */}
          <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-mimo-lilac-container px-3 py-1.5 text-mimo-on-lilac-container sm:left-4 sm:top-4 sm:px-3.5 dark:bg-mimo-lilac-container-dark dark:text-mimo-on-lilac-container-dark">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span className="font-label text-label-sm">Estampado original</span>
          </span>
        </div>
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