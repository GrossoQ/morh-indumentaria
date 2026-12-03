// components/shop/product-gallery.tsx
"use client";

import { useState } from "react";
import Image from "next/image";

export function ProductGallery({ images, productName }: { images: { id: string, url: string, alt: string | null }[], productName: string }) {
  const [activeImage, setActiveImage] = useState(images[0]?.url || "/placeholder.svg");
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Manejar el movimiento del mouse para el zoom
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  return (
    <div className="space-y-4">
      {/* Imagen Principal con Zoom */}
      <div 
        className="relative aspect-square overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-800/50 cursor-zoom-in"
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleMouseMove}
      >
        <Image
          src={activeImage}
          alt={productName}
          fill
          unoptimized
          className={`object-cover transition-transform duration-200 ${isZoomed ? "scale-150" : "scale-100"}`}
          style={{
            transformOrigin: `${mousePos.x}% ${mousePos.y}%`
          }}
        />
      </div>

      {/* Miniaturas */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2">
          {images.map((img) => (
            <div 
              key={img.id} 
              onClick={() => setActiveImage(img.url)}
              className={`relative aspect-square cursor-pointer overflow-hidden rounded-lg border-2 transition-colors ${
                activeImage === img.url 
                  ? "border-brand-500 dark:border-brand-400" 
                  : "border-transparent hover:border-gray-300 dark:hover:border-gray-600"
              }`}
            >
              <Image src={img.url} alt={img.alt || productName} fill unoptimized className="object-cover" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}