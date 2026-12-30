// components/shop/product-purchase-panel.tsx
"use client";

import { useState, useEffect, useMemo } from "react";
import { formatPrice, toTitleCase } from "@/lib/utils";
import { useCartStore } from "@/lib/store/cart";
import {
  ShoppingBag,
  Ruler,
  CheckCircle2,
  Package,
  PenTool,
} from "lucide-react";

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
  description?: string | null;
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

const SIZES = ["S", "M", "L", "XL"];

const SIZE_GUIDE = [
  { size: "S", chest: "87-91", waist: "67-71", hip: "93-97" },
  { size: "M", chest: "92-97", waist: "72-77", hip: "98-103" },
  { size: "L", chest: "98-104", waist: "78-84", hip: "104-110" },
  { size: "XL", chest: "105-112", waist: "85-92", hip: "111-118" },
];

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
    return (
      <p className="font-body text-body-sm text-mimo-error dark:text-mimo-error-dark">
        Prenda no disponible
      </p>
    );
  }

  const isJacket = prod.garmentType === "JACKET";
  const variants = prod.variants.filter(
    (v) =>
      (isJacket || v.color === selectedColor) &&
      (v.contextura || "UNISEX") === selectedContextura
  );

  return (
    <div className="grid grid-cols-4 gap-2">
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
              className="h-10 w-full rounded-full border border-mimo-outline-variant bg-mimo-surface-container-low font-mono text-mono-sm text-mimo-on-surface-variant line-through opacity-60 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-variant-dark"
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
            className={`h-10 w-full rounded-full border font-mono text-mono-sm transition-colors duration-150 ${
              isSelected
                ? "border-mimo-primary bg-mimo-primary text-mimo-on-primary dark:border-mimo-primary-dark dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark"
                : "border-mimo-outline-variant bg-mimo-surface-container-low text-mimo-on-surface hover:border-mimo-primary dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark dark:hover:border-mimo-primary-dark"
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
      <p className="mb-1.5 font-label text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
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
      className={`overflow-hidden rounded-mimo-lg border transition-colors ${
        active
          ? "border-mimo-primary bg-mimo-surface-container-low dark:border-mimo-primary-dark dark:bg-mimo-surface-container-low-dark"
          : "border-mimo-outline-variant dark:border-mimo-outline-variant-dark"
      }`}
    >
      <label className="flex cursor-pointer items-center gap-2.5 p-3 sm:p-4">
        <input
          type="radio"
          name="purchase-mode"
          checked={active}
          onChange={onSelect}
          className="h-4 w-4 shrink-0 accent-[#24657E]"
        />
        <span className="min-w-0 flex-1 font-label text-label-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
          {title}
        </span>
        {badge && (
          <span className="shrink-0 whitespace-nowrap rounded-full bg-mimo-secondary-container px-2.5 py-1 font-body text-label-sm text-mimo-on-secondary-container dark:bg-mimo-secondary-container-dark dark:text-mimo-on-secondary-container-dark">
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
  const [showSizeGuide, setShowSizeGuide] = useState(false);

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
    const formattedName = toTitleCase(product.name);
    const title =
      mode === "SINGLE"
        ? formattedName
        : mode === "JACKET_PANTS"
          ? `${formattedName.split("—")[0]} — Chaqueta + Pantalón`
          : `${formattedName.split("—")[0]} — Conjunto Completo`;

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

    if (window.innerWidth < 1024) {
      openCart();
    }
  };

  const finalPrice = discountPrice || currentPrice;
  const installmentAmount = product.installments
    ? Math.round(finalPrice / product.installments)
    : 0;
  const transferPrice = Math.round(finalPrice * 0.85);

  return (
    <div className="space-y-5 pb-24 sm:space-y-6 lg:pb-0">
      {/* ===== Título + descripción ===== */}
      <div className="flex flex-col gap-2">
        <span className="font-label text-label-sm text-mimo-primary dark:text-mimo-primary-dark">
          {product.garmentType === "JACKET"
            ? "Chaqueta"
            : product.garmentType === "PANTS"
              ? "Pantalón"
              : "Cofia"}
        </span>

        <h1 className="text-balance font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
          {toTitleCase(product.name)}
        </h1>

        {product.description && (
          <p className="text-pretty whitespace-pre-line font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
            {product.description}
          </p>
        )}
      </div>

      {/* ===== Precio ===== */}
      <div className="flex flex-col gap-1 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-low p-4 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          {discountPrice ? (
            <>
              <span className="font-headline text-display-lg-mobile text-mimo-primary tabular-nums leading-none sm:text-display-lg dark:text-mimo-primary-dark">
                {formatPrice(discountPrice)}
              </span>
              <span className="font-body text-body-sm text-mimo-on-surface-variant line-through tabular-nums dark:text-mimo-on-surface-variant-dark">
                {formatPrice(currentPrice)}
              </span>
            </>
          ) : (
            <span className="font-headline text-display-lg-mobile text-mimo-primary tabular-nums leading-none sm:text-display-lg dark:text-mimo-primary-dark">
              {loading ? "Calculando..." : formatPrice(currentPrice)}
            </span>
          )}
        </div>

        {finalPrice > 0 && (
          <>
            <p className="font-body text-body-sm text-mimo-secondary tabular-nums dark:text-mimo-secondary-dark">
              15% OFF transf.: {formatPrice(transferPrice)}
            </p>
            {product.installments > 1 && (
              <p className="font-body text-body-sm text-mimo-on-surface-variant tabular-nums dark:text-mimo-on-surface-variant-dark">
                Hasta {product.installments} cuotas sin interés de{" "}
                {formatPrice(installmentAmount)}
              </p>
            )}
          </>
        )}

        {bundleData && mode !== "SINGLE" && (
          <p className="mt-1 font-body text-body-sm text-mimo-secondary dark:text-mimo-secondary-dark">
            Ahorrás {formatPrice(bundleData.pricing.saving)} comprando el conjunto
          </p>
        )}
      </div>

      {/* ===== Contextura Física ===== */}
      {availableContexturas.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Contextura Física
            </span>
            <span className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              {selectedContextura === "HOMBRE"
                ? "Hombre"
                : selectedContextura === "MUJER"
                  ? "Mujer"
                  : "Unisex"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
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
                className={`h-9 rounded-full px-4 font-label text-label-sm transition-colors duration-150 ${
                  selectedContextura === ctx
                    ? "bg-mimo-primary text-mimo-on-primary dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark"
                    : "bg-mimo-surface-container-low text-mimo-on-surface hover:bg-mimo-surface-container dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-dark"
                }`}
              >
                {ctx === "HOMBRE" ? "Hombre" : ctx === "MUJER" ? "Mujer" : "Unisex"}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ===== Color ===== */}
      {showColors && (
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="font-headline text-title-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Color
            </span>
            <span className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              {selectedColor}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3" role="radiogroup" aria-label="Elegí el color">
            {availableColors.map((color) => {
              const variant = colorSourceProduct?.variants.find((v) => v.color === color);
              const active = selectedColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => handleColorChange(color)}
                  aria-label={`Color ${color}`}
                  aria-checked={active}
                  role="radio"
                  title={color}
                  className={`h-10 w-10 rounded-full transition-transform duration-150 ${
                    active
                      ? "ring-2 ring-mimo-primary ring-offset-2 ring-offset-mimo-surface-container-lowest dark:ring-mimo-primary-dark dark:ring-offset-mimo-surface-container-lowest-dark"
                      : "border border-mimo-outline-variant hover:scale-105 dark:border-mimo-outline-variant-dark"
                  }`}
                  style={{ backgroundColor: variant?.colorHex ?? "#ccc" }}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* ===== Modo de compra ===== */}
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

      {/* ===== Guía de talles (desplegable) ===== */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setShowSizeGuide((v) => !v)}
          aria-expanded={showSizeGuide}
          className="inline-flex items-center gap-1.5 self-start font-label text-label-sm text-mimo-primary hover:underline dark:text-mimo-primary-dark"
        >
          <Ruler className="h-4 w-4" aria-hidden="true" />
          Guía de talles
        </button>

        {showSizeGuide && (
          <div className="overflow-x-auto rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-3 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
            <table className="w-full text-left font-body text-label-sm tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
              <thead>
                <tr className="border-b border-mimo-outline-variant text-mimo-on-surface-variant dark:border-mimo-outline-variant-dark dark:text-mimo-on-surface-variant-dark">
                  <th className="py-1 pr-2">Talle</th>
                  <th className="py-1 pr-2">Busto</th>
                  <th className="py-1 pr-2">Cintura</th>
                  <th className="py-1">Cadera</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_GUIDE.map((row) => (
                  <tr
                    key={row.size}
                    className="border-b border-mimo-outline-variant last:border-0 dark:border-mimo-outline-variant-dark"
                  >
                    <td className="py-1 pr-2 font-mono">{row.size}</td>
                    <td className="py-1 pr-2">{row.chest}</td>
                    <td className="py-1 pr-2">{row.waist}</td>
                    <td className="py-1">{row.hip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ===== Botón agregar (desktop) ===== */}
      <div className="hidden lg:block">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!isAvailable || loading}
          suppressHydrationWarning
          className="mimo-btn-primary h-12 w-full text-base disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          {loading
            ? "Calculando..."
            : !hasSizesSelected
              ? "Seleccioná un talle"
              : !isAvailable
                ? "Sin stock"
                : "Agregar al carrito"}
        </button>
      </div>

      {/* ===== Atributos clave ===== */}
      <ul className="flex flex-col gap-2.5 border-t border-mimo-outline-variant pt-4 dark:border-mimo-outline-variant-dark">
        <li className="flex items-start gap-2.5 font-body text-body-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-mimo-secondary dark:text-mimo-secondary-dark"
            aria-hidden="true"
          />
          <span>Tela Arciel liviana antiarrugas, suave al tacto y de secado rápido</span>
        </li>
        <li className="flex items-start gap-2.5 font-body text-body-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
          <Package
            className="mt-0.5 h-4 w-4 shrink-0 text-mimo-secondary dark:text-mimo-secondary-dark"
            aria-hidden="true"
          />
          <span>4 bolsillos profundos (2 en chaqueta + 2 en pantalón)</span>
        </li>
        <li className="flex items-start gap-2.5 font-body text-body-sm text-mimo-on-surface dark:text-mimo-on-surface-dark">
          <PenTool
            className="mt-0.5 h-4 w-4 shrink-0 text-mimo-secondary dark:text-mimo-secondary-dark"
            aria-hidden="true"
          />
          <span>Bordado personalizado con tu nombre sin cargo adicional</span>
        </li>
      </ul>

      {/* ===== Barra fija inferior (mobile) ===== */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-mimo-outline-variant bg-mimo-surface-container-lowest/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-3 backdrop-blur lg:hidden dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark/95">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <div className="shrink-0">
            <span className="block font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              Total
            </span>
            <span className="font-headline text-title-lg text-mimo-on-surface tabular-nums dark:text-mimo-on-surface-dark">
              {loading ? "..." : formatPrice(finalPrice)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!isAvailable || loading}
            suppressHydrationWarning
            className="mimo-btn-primary h-11 flex-1 text-base disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {loading
              ? "Calculando..."
              : !hasSizesSelected
                ? "Seleccioná un talle"
                : !isAvailable
                  ? "Sin stock"
                  : "Agregar"}
          </button>
        </div>
      </div>
    </div>
  );
}