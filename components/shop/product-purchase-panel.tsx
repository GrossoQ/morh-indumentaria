// components/shop/product-purchase-panel.tsx
"use client";

import { useState, useEffect } from "react";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/lib/store/cart";

type Variant = {
  id: string;
  size: string;
  color: string;
  colorHex: string | null;
  price: number;
  stock: number;
  reserved: number;
};

type Product = {
  id: string;
  name: string;
  garmentType: "JACKET" | "PANTS" | "CAP";
  installments: number;
  images: { url: string }[];
  variants: Variant[];
};

type BundleAvailability = {
  bundleId: string;
  type: "JACKET_PANTS" | "FULL_SET";
  available: number;
  discountPct: number;
  jacket: { productId: string };
  pants: { productId: string };
  cap: { productId: string } | null;
};

export function ProductPurchasePanel({
  product,
  allProductsInModel,
  bundles,
}: {
  product: Product;
  allProductsInModel: Product[];
  bundles: BundleAvailability[];
}) {
  const { addItem } = useCartStore();

  const [jacketVariantId, setJacketVariantId] = useState<string | null>(null);
  const [pantsVariantId, setPantsVariantId] = useState<string | null>(null);
  const [capVariantId, setCapVariantId] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>("");

  const jacketProduct = allProductsInModel.find(p => p.garmentType === "JACKET");
  const pantsProduct = allProductsInModel.find(p => p.garmentType === "PANTS");
  const capProduct = allProductsInModel.find(p => p.garmentType === "CAP");

  const hasPants = !!pantsProduct;
  const hasCap = !!capProduct;
  
  // Por defecto, si hay pantalón, arrancamos en "Chaqueta + Pantalón". Si no, en "Solo esta prenda".
  const defaultMode = hasPants ? "JACKET_PANTS" : "SINGLE";
  const [mode, setMode] = useState<"JACKET_PANTS" | "FULL_SET" | "SINGLE">(defaultMode as any);
  
  const [bundleData, setBundleData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Colores disponibles (los sacamos del pantalón o la cofia, que son los que tienen colores reales)
  const colorSourceProduct = pantsProduct || capProduct;
  const availableColors = Array.from(new Set(colorSourceProduct?.variants.map(v => v.color) || []));

  useEffect(() => {
    // Si es chaqueta y estamos en modo SINGLE, forzamos "Único"
    if (mode === "SINGLE" && product.garmentType === "JACKET") {
      setSelectedColor("Único");
      return;
    }
    
    // Si hay colores disponibles (pantalón/cofia), seleccionamos el primero
    if (availableColors.length > 0 && !availableColors.includes(selectedColor)) {
      setSelectedColor(availableColors[0]);
    }
  }, [availableColors, selectedColor, mode, product.garmentType]);

  useEffect(() => {
    if (mode === "SINGLE") {
      setBundleData(null);
      return;
    }
    if (!jacketVariantId || !pantsVariantId) return;
    if (mode === "FULL_SET" && !capVariantId) return;

    setLoading(true);
    fetch("/api/bundles/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jacketVariantId,
        pantsVariantId,
        capVariantId: mode === "FULL_SET" ? capVariantId : null,
        bundleType: mode,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.ok) setBundleData(data.data);
      })
      .finally(() => setLoading(false));
  }, [mode, jacketVariantId, pantsVariantId, capVariantId]);

  const renderSizeGrid = (
    prod: Product | undefined,
    selectedId: string | null,
    onSelect: (id: string) => void
  ) => {
    if (!prod) return <p className="text-sm text-red-500">Prenda no disponible</p>;
    
    const isJacket = prod.garmentType === "JACKET";
    const filteredVariants = isJacket 
      ? prod.variants 
      : prod.variants.filter(v => v.color === selectedColor);
    
    const sizes = ["S", "M", "L", "XL", "XXL"];
    const prodColors = isJacket ? [] : Array.from(new Set(prod.variants.map(v => v.color)));

    return (
      <div className="mt-2">
        {/* Selector de color mini (solo si no es chaqueta y hay más de un color) */}
        {!isJacket && prodColors.length > 0 && (
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs text-gray-500 dark:text-gray-400">Color:</span>
            <div className="flex gap-1.5">
              {prodColors.map((color) => {
                const variant = prod.variants.find(v => v.color === color);
                return (
                  <button
                    key={color}
                    onClick={() => {
                      setSelectedColor(color);
                      setJacketVariantId(null);
                      setPantsVariantId(null);
                      setCapVariantId(null);
                    }}
                    className={`h-6 w-6 rounded-full border-2 ${
                      selectedColor === color ? "border-brand-600" : "border-gray-200 dark:border-gray-700"
                    }`}
                    style={{ backgroundColor: variant?.colorHex ?? "#ccc" }}
                    title={color}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Grilla de talles */}
        <div className="flex flex-wrap gap-2">
          {sizes.map((size) => {
            const variant = filteredVariants.find(v => v.size === size);
            const available = variant ? variant.stock - variant.reserved : 0;
            const isSelected = variant?.id === selectedId;

            if (!variant || available <= 0) {
              return (
                <button key={size} disabled className="h-10 w-12 rounded border border-gray-200 bg-gray-50 text-xs text-gray-400 line-through dark:border-gray-700 dark:bg-gray-800 dark:text-gray-600">
                  {size}
                </button>
              );
            }

            return (
              <button
                key={size}
                onClick={() => onSelect(variant.id)}
                className={`h-10 w-12 rounded border text-xs font-medium transition-colors ${
                  isSelected
                    ? "border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-900/30 dark:text-brand-300"
                    : "border-gray-300 text-gray-700 hover:border-brand-500 dark:border-gray-700 dark:text-gray-300 dark:hover:border-brand-500"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const singleVariant = product.variants.find(v => {
    const matchesColor = product.garmentType === "JACKET" || v.color === selectedColor;
    if (!matchesColor) return false;

    if (product.garmentType === "JACKET") return v.id === jacketVariantId;
    if (product.garmentType === "PANTS") return v.id === pantsVariantId;
    if (product.garmentType === "CAP") return v.id === capVariantId;
    return false;
  });
  
  const singlePrice = singleVariant?.price || product.variants.find(v => v.color === selectedColor)?.price || product.basePrice || 0;

  const hasSizesSelected = mode === "SINGLE" 
    ? (product.garmentType === "JACKET" ? !!jacketVariantId : product.garmentType === "PANTS" ? !!pantsVariantId : !!capVariantId)
    : mode === "JACKET_PANTS" 
      ? (!!jacketVariantId && !!pantsVariantId)
      : (!!jacketVariantId && !!pantsVariantId && !!capVariantId);

  const currentPrice = mode === "SINGLE" ? singlePrice : bundleData?.pricing?.total || 0;
  const isAvailable = hasSizesSelected && (mode === "SINGLE" ? (singleVariant ? (singleVariant.stock - singleVariant.reserved) > 0 : false) : (bundleData?.available > 0));

  return (
    <div className="space-y-6">
      {/* Modo de Compra */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-2 dark:text-white">Modo de compra</h3>
        <div className="space-y-3">
          
          {/* Opción 1: Chaqueta + Pantalón */}
          {hasPants && (
            <label className={`flex flex-col p-4 border rounded-lg cursor-pointer transition-colors ${mode === "JACKET_PANTS" ? "border-brand-600 bg-brand-50/30 dark:border-brand-500 dark:bg-brand-900/10" : "border-gray-200 dark:border-gray-700"}`}>
              <div className="flex items-center gap-2">
                <input type="radio" checked={mode === "JACKET_PANTS"} onChange={() => setMode("JACKET_PANTS")} className="text-brand-600 dark:border-gray-600 dark:bg-gray-800" />
                <span className="font-semibold text-gray-900 dark:text-white">Chaqueta + Pantalón</span>
                {bundles.find(b => b.type === "JACKET_PANTS") && (
                  <span className="ml-auto bg-surgical-100 text-surgical-800 text-xs font-bold px-2 py-1 rounded dark:bg-surgical-900/30 dark:text-surgical-400">
                    {bundles.find(b => b.type === "JACKET_PANTS")?.discountPct}% OFF
                  </span>
                )}
              </div>
              {mode === "JACKET_PANTS" && (
                <div className="mt-4 pl-6">
                  <p className="text-xs font-medium text-gray-500 mb-1 dark:text-gray-400">Talle Chaqueta</p>
                  {renderSizeGrid(jacketProduct, jacketVariantId, setJacketVariantId)}
                  <p className="text-xs font-medium text-gray-500 mt-3 mb-1 dark:text-gray-400">Talle Pantalón</p>
                  {renderSizeGrid(pantsProduct, pantsVariantId, setPantsVariantId)}
                </div>
              )}
            </label>
          )}

          {/* Opción 2: Conjunto Completo */}
          {hasPants && hasCap && (
            <label className={`flex flex-col p-4 border rounded-lg cursor-pointer transition-colors ${mode === "FULL_SET" ? "border-brand-600 bg-brand-50/30 dark:border-brand-500 dark:bg-brand-900/10" : "border-gray-200 dark:border-gray-700"}`}>
              <div className="flex items-center gap-2">
                <input type="radio" checked={mode === "FULL_SET"} onChange={() => setMode("FULL_SET")} className="text-brand-600 dark:border-gray-600 dark:bg-gray-800" />
                <span className="font-semibold text-gray-900 dark:text-white">Conjunto Completo (con cofia)</span>
                {bundles.find(b => b.type === "FULL_SET") && (
                  <span className="ml-auto bg-surgical-100 text-surgical-800 text-xs font-bold px-2 py-1 rounded dark:bg-surgical-900/30 dark:text-surgical-400">
                    {bundles.find(b => b.type === "FULL_SET")?.discountPct}% OFF
                  </span>
                )}
              </div>
              {mode === "FULL_SET" && (
                <div className="mt-4 pl-6">
                  <p className="text-xs font-medium text-gray-500 mb-1 dark:text-gray-400">Talle Chaqueta</p>
                  {renderSizeGrid(jacketProduct, jacketVariantId, setJacketVariantId)}
                  <p className="text-xs font-medium text-gray-500 mt-3 mb-1 dark:text-gray-400">Talle Pantalón</p>
                  {renderSizeGrid(pantsProduct, pantsVariantId, setPantsVariantId)}
                  <p className="text-xs font-medium text-gray-500 mt-3 mb-1 dark:text-gray-400">Talle Cofia</p>
                  {renderSizeGrid(capProduct, capVariantId, setCapVariantId)}
                </div>
              )}
            </label>
          )}

          {/* Opción 3: Prenda Suelta */}
          <label className={`flex flex-col p-4 border rounded-lg cursor-pointer transition-colors ${mode === "SINGLE" ? "border-brand-600 bg-brand-50/30 dark:border-brand-500 dark:bg-brand-900/10" : "border-gray-200 dark:border-gray-700"}`}>
            <div className="flex items-center gap-2">
              <input type="radio" checked={mode === "SINGLE"} onChange={() => setMode("SINGLE")} className="text-brand-600 dark:border-gray-600 dark:bg-gray-800" />
              <span className="font-semibold text-gray-900 dark:text-white">Solo esta prenda</span>
            </div>
            {mode === "SINGLE" && (
              <div className="mt-4 pl-6">
                <p className="text-xs font-medium text-gray-500 mb-1 dark:text-gray-400">Talle</p>
                {product.garmentType === "JACKET" && renderSizeGrid(jacketProduct, jacketVariantId, setJacketVariantId)}
                {product.garmentType === "PANTS" && renderSizeGrid(pantsProduct, pantsVariantId, setPantsVariantId)}
                {product.garmentType === "CAP" && renderSizeGrid(capProduct, capVariantId, setCapVariantId)}
              </div>
            )}
          </label>
        </div>
      </div>

      {/* Precio y Agregar al Carrito */}
      <div className="border-t border-gray-200 pt-6 dark:border-gray-800">
        {bundleData && mode !== "SINGLE" && (
          <div className="mb-2 flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <span>Precio por separado:</span>
            <span className="line-through">{formatPrice(bundleData.pricing.subtotal)}</span>
          </div>
        )}
        
        <div className="flex items-end justify-between mb-4">
          <div>
            <span className="text-sm text-gray-500 block dark:text-gray-400">Precio final:</span>
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              {loading ? "Calculando..." : formatPrice(currentPrice)}
            </span>
          </div>
          {bundleData && mode !== "SINGLE" && (
            <div className="text-right">
              <span className="text-sm text-surgical-600 font-semibold bg-surgical-50 px-2 py-1 rounded dark:bg-surgical-900/30 dark:text-surgical-400">
                Ahorrás {formatPrice(bundleData.pricing.saving)}
              </span>
            </div>
          )}
        </div>

        <Button 
          size="lg" 
          className="w-full text-lg" 
          disabled={!isAvailable || loading}
          suppressHydrationWarning
          onClick={() => {
            const title = mode === "SINGLE" 
              ? product.name 
              : mode === "JACKET_PANTS" 
                ? `${product.name.split('—')[0]} — Chaqueta + Pantalón`
                : `${product.name.split('—')[0]} — Conjunto Completo`;

            addItem({
              type: mode,
              quantity: 1,
              title,
              imageUrl: product.images?.[0]?.url || null,
              price: currentPrice,
              color: selectedColor,
              jacketVariantId: jacketVariantId || undefined,
              pantsVariantId: pantsVariantId || undefined,
              capVariantId: capVariantId || undefined,
              jacketSize: jacketProduct?.variants.find(v => v.id === jacketVariantId)?.size,
              pantsSize: pantsProduct?.variants.find(v => v.id === pantsVariantId)?.size,
              capSize: capProduct?.variants.find(v => v.id === capVariantId)?.size,
            });
          }}
        >
          {loading ? "Calculando..." : !hasSizesSelected ? "Seleccioná un talle" : !isAvailable ? "Sin stock" : "Agregar al carrito"}
        </Button>
        
        {currentPrice > 0 && (
          <p className="mt-3 text-center text-sm text-gray-500 dark:text-gray-400">
            {product.installments} cuotas sin interés de {formatPrice(Math.round(currentPrice / (product.installments || 1)))}
          </p>
        )}
      </div>
    </div>
  );
}