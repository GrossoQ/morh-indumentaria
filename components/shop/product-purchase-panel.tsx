// components/shop/product-purchase-panel.tsx
"use client";

import { useState, useEffect, useMemo } from "react";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/lib/store/cart";
import { ShoppingBag } from "lucide-react";

type Variant = {
  id: string;
  size: string;
  color: string;
  colorHex: string | null;
  contextura: string;
  price: number;
  stock: number;
  reserved: number;
};

type Product = {
  id: string;
  name: string;
  garmentType: "JACKET" | "PANTS" | "CAP";
  installments: number;
  basePrice: number;
  salePct?: number | null;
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

type Mode = "JACKET_PANTS" | "FULL_SET" | "SINGLE";

const SIZES = ["S", "M", "L", "XL", "XXL"];

/* ---------- Grilla de talles ---------- */
function SizeGrid({
  prod,
  selectedColor,
  selectedContextura,
  selectedId,
  onSelect,
}: {
  prod: Product | undefined;
  selectedColor: string;
  selectedContextura: string;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  if (!prod) {
    return <p className="text-sm text-red-500">Prenda no disponible</p>;
  }

  const isJacket = prod.garmentType === "JACKET";
  const variants = prod.variants.filter(
    (v) =>
      (isJacket || v.color === selectedColor) &&
      (v.contextura || "UNISEX") === selectedContextura
  );

  return (
    <div className="grid grid-cols-5 gap-2 sm:flex sm:flex-wrap">
      {SIZES.map((size) => {
        const variant = variants.find((v) => v.size === size);
        const available = variant ? variant.stock - variant.reserved : 0;
        const isSelected = !!variant && variant.id === selectedId;

        if (!variant || available <= 0) {
          return (
            <button
              key={size}
              type="button"
              disabled
              aria-label={`Talle ${size}, agotado`}
              className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-400 line-through sm:w-14 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-600"
            >
              {size}
            </button>
          );
        }

        return (
          <button
            key={size}
            type="button"
            onClick={() => onSelect(variant.id)}
            aria-pressed={isSelected}
            aria-label={`Talle ${size}`}
            className={`h-11 w-full rounded-lg border text-sm font-medium transition-colors sm:w-14 ${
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
  );
}

function SizeSection({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <p className="mb-1.5 text-xs font-medium text-gray-500 dark:text-gray-400">
        {label}
      </p>
      {children}
    </div>
  );
}

/* ---------- Tarjeta de modo de compra ---------- */
function ModeCard({
  active,
  title,
  badge,
  onSelect,
  children,
}: {
  active: boolean;
  title: string;
  badge?: string;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`rounded-lg border transition-colors ${
        active
          ? "border-brand-600 bg-brand-50/30 dark:border-brand-500 dark:bg-brand-900/10"
          : "border-gray-200 dark:border-gray-700"
      }`}
    >
      <label className="flex cursor-pointer items-center gap-2.5 p-3 sm:p-4">
        <input
          type="radio"
          name="purchase-mode"
          checked={active}
          onChange={onSelect}
          className="h-4 w-4 shrink-0 text-brand-600 dark:border-gray-600 dark:bg-gray-800"
        />
        <span className="min-w-0 flex-1 text-sm font-semibold text-gray-900 sm:text-base dark:text-white">
          {title}
        </span>
        {badge && (
          <span className="shrink-0 whitespace-nowrap rounded bg-surgical-100 px-2 py-1 text-xs font-bold text-surgical-800 dark:bg-surgical-900/30 dark:text-surgical-400">
            {badge}
          </span>
        )}
      </label>

      {active && (
        <div className="space-y-4 px-3 pb-4 sm:pl-10 sm:pr-4">{children}</div>
      )}
    </div>
  );
}

/* ---------- Panel principal ---------- */
export function ProductPurchasePanel({
  product,
  allProductsInModel,
  bundles,
}: {
  product: Product;
  allProductsInModel: Product[];
  bundles: BundleAvailability[];
}) {
  const { addItem, openCart } = useCartStore();

  const [jacketVariantId, setJacketVariantId] = useState<string | null>(null);
  const [pantsVariantId, setPantsVariantId] = useState<string | null>(null);
  const [capVariantId, setCapVariantId] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>("");

  const [selectedContextura, setSelectedContextura] = useState<string>("UNISEX");

  const jacketProduct = allProductsInModel.find((p) => p.garmentType === "JACKET");
  const pantsProduct = allProductsInModel.find((p) => p.garmentType === "PANTS");
  const capProduct = allProductsInModel.find((p) => p.garmentType === "CAP");

  const hasPants = !!pantsProduct;
  const hasCap = !!capProduct;

  const [mode, setMode] = useState<Mode>(hasPants ? "JACKET_PANTS" : "SINGLE");

  const [bundleData, setBundleData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const colorSourceProduct = pantsProduct || capProduct;
  const availableColors = useMemo(
    () => Array.from(new Set(colorSourceProduct?.variants.map((v) => v.color) || [])),
    [colorSourceProduct]
  );

  const contextSourceProduct = pantsProduct || jacketProduct || capProduct;
  const availableContexturas = useMemo(
    () =>
      Array.from(
        new Set(contextSourceProduct?.variants.map((v) => v.contextura || "UNISEX") || [])
      ),
    [contextSourceProduct]
  );

  useEffect(() => {
    if (mode === "SINGLE" && product.garmentType === "JACKET") {
      setSelectedColor("Único");
      return;
    }
    if (availableColors.length > 0 && !availableColors.includes(selectedColor)) {
      setSelectedColor(availableColors[0]);
    }
  }, [availableColors, selectedColor, mode, product.garmentType]);

  useEffect(() => {
    if (
      availableContexturas.length > 0 &&
      !availableContexturas.includes(selectedContextura)
    ) {
      setSelectedContextura(availableContexturas[0]);
    }
  }, [availableContexturas, selectedContextura]);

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

  const handleColorChange = (color: string) => {
    setSelectedColor(color);
    setPantsVariantId(null);
    setCapVariantId(null);
  };

  const singleVariant = product.variants.find((v) => {
    const matchesColor = product.garmentType === "JACKET" || v.color === selectedColor;
    const matchesContextura = (v.contextura || "UNISEX") === selectedContextura;
    if (!matchesColor || !matchesContextura) return false;

    if (product.garmentType === "JACKET") return v.id === jacketVariantId;
    if (product.garmentType === "PANTS") return v.id === pantsVariantId;
    if (product.garmentType === "CAP") return v.id === capVariantId;
    return false;
  });

  const singlePrice =
    singleVariant?.price ||
    product.variants.find((v) => v.color === selectedColor)?.price ||
    product.basePrice ||
    0;

  const hasSizesSelected =
    mode === "SINGLE"
      ? product.garmentType === "JACKET"
        ? !!jacketVariantId
        : product.garmentType === "PANTS"
          ? !!pantsVariantId
          : !!capVariantId
      : mode === "JACKET_PANTS"
        ? !!jacketVariantId && !!pantsVariantId
        : !!jacketVariantId && !!pantsVariantId && !!capVariantId;

  const currentPrice = mode === "SINGLE" ? singlePrice : bundleData?.pricing?.total || 0;

  const discountPrice =
    product.salePct && product.salePct > 0
      ? Math.round(currentPrice * (1 - product.salePct / 100))
      : null;

  const isAvailable =
    hasSizesSelected &&
    (mode === "SINGLE"
      ? singleVariant
        ? singleVariant.stock - singleVariant.reserved > 0
        : false
      : bundleData?.available > 0);

  const showColors =
    availableColors.length > 0 && !(mode === "SINGLE" && product.garmentType === "JACKET");

  const gridProps = { selectedColor, selectedContextura };

  const handleAddToCart = () => {
    const title =
      mode === "SINGLE"
        ? product.name
        : mode === "JACKET_PANTS"
          ? `${product.name.split("—")[0]} — Chaqueta + Pantalón`
          : `${product.name.split("—")[0]} — Conjunto Completo`;

    addItem({
      type: mode,
      quantity: 1,
      title,
      imageUrl: product.images?.[0]?.url || null,
      price: discountPrice || currentPrice,
      color: selectedColor,
      jacketVariantId: jacketVariantId || undefined,
      pantsVariantId: pantsVariantId || undefined,
      capVariantId: capVariantId || undefined,
      jacketSize: jacketProduct?.variants.find((v) => v.id === jacketVariantId)?.size,
      pantsSize: pantsProduct?.variants.find((v) => v.id === pantsVariantId)?.size,
      capSize: capProduct?.variants.find((v) => v.id === capVariantId)?.size,
    });
    
    // En celular, abrimos el carrito automáticamente
    if (window.innerWidth < 1024) {
      openCart();
    }
  };

  return (
    <div className="space-y-5 pb-24 sm:space-y-6 lg:pb-0">
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
          Modo de compra
        </h3>

        {availableContexturas.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
              Sexo:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {availableContexturas.map((ctx) => (
                <button
                  key={ctx}
                  type="button"
                  aria-pressed={selectedContextura === ctx}
                  onClick={() => {
                    setSelectedContextura(ctx);
                    setJacketVariantId(null);
                    setPantsVariantId(null);
                    setCapVariantId(null);
                  }}
                  className={`h-9 rounded-lg px-4 text-sm font-medium transition-colors ${
                    selectedContextura === ctx
                      ? "bg-brand-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  }`}
                >
                  {ctx === "HOMBRE" ? "Hombre" : ctx === "MUJER" ? "Mujer" : "Unisex"}
                </button>
              ))}
            </div>
          </div>
        )}

        {showColors && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
              Color:
              {selectedColor && (
                <span className="ml-1 text-gray-900 dark:text-gray-100">
                  {selectedColor}
                </span>
              )}
            </span>
            <div className="flex flex-wrap gap-2">
              {availableColors.map((color) => {
                const variant = colorSourceProduct?.variants.find((v) => v.color === color);
                const active = selectedColor === color;
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => handleColorChange(color)}
                    aria-label={`Color ${color}`}
                    aria-pressed={active}
                    title={color}
                    className={`h-9 w-9 rounded-full border-2 transition-shadow ${
                      active
                        ? "border-brand-600 ring-2 ring-brand-600/30 ring-offset-2 dark:ring-offset-gray-950"
                        : "border-gray-200 dark:border-gray-700"
                    }`}
                    style={{ backgroundColor: variant?.colorHex ?? "#ccc" }}
                  />
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-3">
          {hasPants && (
            <ModeCard
              active={mode === "JACKET_PANTS"}
              title="Chaqueta + Pantalón"
              badge={
                bundles.find((b) => b.type === "JACKET_PANTS")
                  ? `${bundles.find((b) => b.type === "JACKET_PANTS")?.discountPct}% OFF`
                  : undefined
              }
              onSelect={() => setMode("JACKET_PANTS")}
            >
              <SizeSection label="Talle chaqueta">
                <SizeGrid
                  {...gridProps}
                  prod={jacketProduct}
                  selectedId={jacketVariantId}
                  onSelect={setJacketVariantId}
                />
              </SizeSection>
              <SizeSection label="Talle pantalón">
                <SizeGrid
                  {...gridProps}
                  prod={pantsProduct}
                  selectedId={pantsVariantId}
                  onSelect={setPantsVariantId}
                />
              </SizeSection>
            </ModeCard>
          )}

          {hasPants && hasCap && (
            <ModeCard
              active={mode === "FULL_SET"}
              title="Conjunto completo (con cofia)"
              badge={
                bundles.find((b) => b.type === "FULL_SET")
                  ? `${bundles.find((b) => b.type === "FULL_SET")?.discountPct}% OFF`
                  : undefined
              }
              onSelect={() => setMode("FULL_SET")}
            >
              <SizeSection label="Talle chaqueta">
                <SizeGrid
                  {...gridProps}
                  prod={jacketProduct}
                  selectedId={jacketVariantId}
                  onSelect={setJacketVariantId}
                />
              </SizeSection>
              <SizeSection label="Talle pantalón">
                <SizeGrid
                  {...gridProps}
                  prod={pantsProduct}
                  selectedId={pantsVariantId}
                  onSelect={setPantsVariantId}
                />
              </SizeSection>
              <SizeSection label="Talle cofia">
                <SizeGrid
                  {...gridProps}
                  prod={capProduct}
                  selectedId={capVariantId}
                  onSelect={setCapVariantId}
                />
              </SizeSection>
            </ModeCard>
          )}

          <ModeCard
            active={mode === "SINGLE"}
            title="Solo esta prenda"
            onSelect={() => setMode("SINGLE")}
          >
            <SizeSection label="Talle">
              {product.garmentType === "JACKET" && (
                <SizeGrid
                  {...gridProps}
                  prod={jacketProduct}
                  selectedId={jacketVariantId}
                  onSelect={setJacketVariantId}
                />
              )}
              {product.garmentType === "PANTS" && (
                <SizeGrid
                  {...gridProps}
                  prod={pantsProduct}
                  selectedId={pantsVariantId}
                  onSelect={setPantsVariantId}
                />
              )}
              {product.garmentType === "CAP" && (
                <SizeGrid
                  {...gridProps}
                  prod={capProduct}
                  selectedId={capVariantId}
                  onSelect={setCapVariantId}
                />
              )}
            </SizeSection>
          </ModeCard>
        </div>
      </div>

      {/* Precio y compra */}
      <div className="border-t border-gray-200 pt-5 sm:pt-6 dark:border-gray-800">
        {bundleData && mode !== "SINGLE" && (
          <div className="mb-2 flex items-center justify-between gap-2 text-sm text-gray-500 dark:text-gray-400">
            <span>Precio por separado:</span>
            <span className="line-through">{formatPrice(bundleData.pricing.subtotal)}</span>
          </div>
        )}

        <div className="mb-4 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
          <div className="min-w-0">
            <span className="block text-sm text-gray-500 dark:text-gray-400">
              Precio final:
            </span>
            {discountPrice ? (
              <>
                <span className="block text-sm text-gray-400 line-through dark:text-gray-500">
                  {formatPrice(currentPrice)}
                </span>
                <span className="text-2xl font-bold text-red-600 sm:text-3xl dark:text-red-400">
                  {formatPrice(discountPrice)}
                </span>
                <span className="ml-2 rounded bg-red-500 px-2 py-1 align-middle text-xs font-bold text-white">
                  -{product.salePct}%
                </span>
              </>
            ) : (
              <span className="text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">
                {loading ? "Calculando..." : formatPrice(currentPrice)}
              </span>
            )}
          </div>

          {bundleData && mode !== "SINGLE" && !discountPrice && (
            <span className="rounded bg-surgical-50 px-2 py-1 text-sm font-semibold text-surgical-600 dark:bg-surgical-900/30 dark:text-surgical-400">
              Ahorrás {formatPrice(bundleData.pricing.saving)}
            </span>
          )}
        </div>

        {/* Botón de agregar (visible en desktop) */}
        <div className="hidden lg:block">
          <Button
            size="lg"
            className="h-12 w-full text-base sm:text-lg"
            disabled={!isAvailable || loading}
            suppressHydrationWarning
            onClick={handleAddToCart}
          >
            {loading
              ? "Calculando..."
              : !hasSizesSelected
                ? "Seleccioná un talle"
                : !isAvailable
                  ? "Sin stock"
                  : "Agregar al carrito"}
          </Button>
        </div>

        {(discountPrice || currentPrice) > 0 && (
          <p className="mt-3 text-center text-sm text-gray-500 dark:text-gray-400">
            {product.installments} cuotas sin interés de{" "}
            {formatPrice(
              Math.round((discountPrice || currentPrice) / (product.installments || 1))
            )}
          </p>
        )}
      </div>

      {/* Barra fija inferior (solo mobile y tablet) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-3 backdrop-blur lg:hidden dark:border-gray-800 dark:bg-gray-950/95">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <div className="shrink-0">
            <span className="block text-xs text-gray-500 dark:text-gray-400">
              Total
            </span>
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              {loading ? "..." : formatPrice(discountPrice || currentPrice)}
            </span>
          </div>
          <Button
            size="lg"
            className="h-11 flex-1 text-base"
            disabled={!isAvailable || loading}
            suppressHydrationWarning
            onClick={handleAddToCart}
          >
            <ShoppingBag className="mr-2 h-5 w-5" />
            {loading
              ? "Calculando..."
              : !hasSizesSelected
                ? "Seleccioná un talle"
                : !isAvailable
                  ? "Sin stock"
                  : "Agregar"}
          </Button>
        </div>
      </div>
    </div>
  );
}