// components/admin/product-form.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { CustomSelect } from "@/components/ui/custom-select";

type VariantForm = {
  id?: string;
  size: string;
  color: string;
  sku: string;
  stock: string;
  salePct?: string;
  contextura: string;
};

const inputClass =
  "w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-body text-body-md text-mimo-on-surface placeholder:text-mimo-on-surface-variant focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark dark:placeholder:text-mimo-on-surface-variant-dark";

const labelClass =
  "mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark";

const subLabelClass =
  "mb-1 block font-label text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark";

export function ProductForm({ initialData }: { initialData?: any }) {
  const router = useRouter();
  const isEditing = !!initialData;

  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [garmentType, setGarmentType] = useState(
    initialData?.garmentType || "JACKET"
  );
  const [gender, setGender] = useState(initialData?.gender || "UNISEX");
  const [pattern, setPattern] = useState(initialData?.pattern || "ESTAMPADO");
  const [fabric, setFabric] = useState(initialData?.fabric || "Microfibra");
  const [basePrice, setBasePrice] = useState(
    initialData?.basePrice?.toString() || ""
  );
  const [imageUrl, setImageUrl] = useState(initialData?.images?.[0]?.url || "");
  const [status, setStatus] = useState(initialData?.status || "ACTIVE");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [variants, setVariants] = useState<VariantForm[]>(
    initialData?.variants?.map((v: any) => ({
      id: v.id,
      size: v.size,
      color: v.color,
      sku: v.sku,
      stock: v.stock?.toString() || "0",
      contextura: v.contextura || "MUJER",
    })) || [
      { size: "M", color: "Único", sku: "", stock: "0", contextura: "MUJER" },
    ]
  );

  const [saleEndsAt, setSaleEndsAt] = useState(
    initialData?.saleEndsAt
      ? new Date(initialData.saleEndsAt).toISOString().split("T")[0]
      : ""
  );
  const [salePct, setSalePct] = useState(initialData?.salePct?.toString() || "");

  useEffect(() => {
    if (garmentType === "JACKET") {
      setFabric("Microfibra");
    } else if (garmentType === "PANTS") {
      setFabric("Arciel Rígido");
    }
  }, [garmentType]);

  const addVariant = () => {
    setVariants([
      ...variants,
      {
        size: "M",
        color: garmentType === "JACKET" ? "Único" : "Blanco",
        sku: "",
        stock: "0",
        contextura: "MUJER",
      },
    ]);
  };

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const updateVariant = (index: number, field: keyof VariantForm, value: any) => {
    const newVariants = [...variants];
    newVariants[index] = { ...newVariants[index], [field]: value };
    setVariants(newVariants);
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.url) setImageUrl(data.url);
      else alert(data.error || "Error al subir la imagen");
    } catch {
      alert("Error de conexión al subir la imagen");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const slug = name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

      let finalVariants = variants;
      if (variants.length === 0) {
        finalVariants = [
          {
            size: "Único",
            color: "Único",
            sku: `${slug}-unico`,
            stock: "0",
            contextura: "MUJER",
          },
        ];
      }

      const method = isEditing ? "PUT" : "POST";
      const bodyData = {
        ...(isEditing && { id: initialData.id }),
        name,
        slug,
        description,
        garmentType,
        gender,
        pattern,
        fabric,
        basePrice: Number(basePrice) || 0,
        saleEndsAt: saleEndsAt || null,
        salePct: salePct ? Number(salePct) : null,
        imageUrl,
        status,
        variants: finalVariants.map((v) => ({
          size: v.size,
          color: v.color || "Único",
          contextura: v.contextura || "MUJER",
          salePct: v.salePct ? Number(v.salePct) : null,
          sku:
            v.sku ||
            `${slug}-${v.size}-${(v.color || "unico").replace(/\s+/g, "")}`.toUpperCase(),
          stock: Number(v.stock) || 0,
        })),
      };

      const res = await fetch("/api/admin/products", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Error al guardar");
      }

      router.push("/admin/productos");
      router.refresh();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const fabricOptions =
    garmentType === "JACKET"
      ? ["Microfibra", "Arciel Rígido", "Arciel Expandex"]
      : ["Arciel Rígido", "Arciel Expandex"];

  return (
    <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
      {/* ===== Info general + precios + publicación (2 cols desktop) ===== */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        {/* Izquierda: datos */}
        <div className="flex flex-col gap-5 lg:col-span-8">
          {/* Info general */}
          <section className="flex flex-col gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
            <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Información general
            </h2>

            <div>
              <label htmlFor="name" className={labelClass}>
                Nombre del producto
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                required
                placeholder="Ej: Ambo Nubes Celestes"
              />
            </div>

            <div>
              <label htmlFor="description" className={labelClass}>
                Descripción
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={`${inputClass} min-h-[96px] resize-y`}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="garmentType" className={labelClass}>
                  Tipo de prenda
                </label>
                <CustomSelect
                  id="garmentType"
                  value={garmentType}
                  onChange={setGarmentType}
                  options={[
                    { value: "JACKET", label: "Chaqueta" },
                    { value: "PANTS", label: "Pantalón" },
                    { value: "CAP", label: "Cofia" },
                  ]}
                  buttonClassName="rounded-mimo-md bg-mimo-surface-container-low py-2.5 text-body-md dark:bg-mimo-surface-container-low-dark"
                />
              </div>
              <div>
                <label htmlFor="gender" className={labelClass}>
                  Estilo
                </label>
                <CustomSelect
                  id="gender"
                  value={gender}
                  onChange={setGender}
                  options={[
                    { value: "UNISEX", label: "Unisex" },
                    { value: "FEMENINO", label: "Femenino" },
                    { value: "MASCULINO", label: "Masculino" },
                  ]}
                  buttonClassName="rounded-mimo-md bg-mimo-surface-container-low py-2.5 text-body-md dark:bg-mimo-surface-container-low-dark"
                />
              </div>
              <div>
                <label htmlFor="pattern" className={labelClass}>
                  Estampado o Liso
                </label>
                <CustomSelect
                  id="pattern"
                  value={pattern}
                  onChange={setPattern}
                  options={[
                    { value: "ESTAMPADO", label: "Estampado" },
                    { value: "LISO", label: "Liso" },
                  ]}
                  buttonClassName="rounded-mimo-md bg-mimo-surface-container-low py-2.5 text-body-md dark:bg-mimo-surface-container-low-dark"
                />
              </div>
              <div>
                <label htmlFor="fabric" className={labelClass}>
                  Tela
                </label>
                <CustomSelect
                  id="fabric"
                  value={fabric}
                  onChange={setFabric}
                  options={fabricOptions.map((f) => ({ value: f, label: f }))}
                  buttonClassName="rounded-mimo-md bg-mimo-surface-container-low py-2.5 text-body-md dark:bg-mimo-surface-container-low-dark"
                />
              </div>
              <div>
                <label htmlFor="status" className={labelClass}>
                  Estado
                </label>
                <CustomSelect
                  id="status"
                  value={status}
                  onChange={setStatus}
                  options={[
                    { value: "ACTIVE", label: "Activo (visible en catálogo)" },
                    { value: "HIDDEN", label: "Oculto" },
                  ]}
                  buttonClassName="rounded-mimo-md bg-mimo-surface-container-low py-2.5 text-body-md dark:bg-mimo-surface-container-low-dark"
                />
              </div>
            </div>
          </section>

          {/* Variantes */}
          <section className="flex flex-col gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  Variantes (talles y colores)
                </h2>
                <p className="mt-1 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                  Stock y SKU por combinación
                </p>
              </div>
              <button
                type="button"
                onClick={addVariant}
                className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-4 font-label text-label-sm text-mimo-on-surface hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Agregar
              </button>
            </div>

            <div className="space-y-3">
              {variants.map((v, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-3 rounded-mimo-md bg-mimo-surface-container-low p-3 sm:flex-row sm:items-end dark:bg-mimo-surface-container-low-dark"
                >
                  <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-6">
                    <div className="sm:col-span-1">
                      <label className={subLabelClass}>Talle</label>
                      <CustomSelect
                        value={v.size}
                        onChange={(val) => updateVariant(index, "size", val)}
                        options={["S", "M", "L", "XL", "Único"].map((s) => ({
                          value: s,
                          label: s,
                        }))}
                        ariaLabel="Talle"
                        buttonClassName="rounded-mimo-md bg-mimo-surface-container-lowest py-1.5 font-mono text-mono-sm dark:bg-mimo-surface-container-lowest-dark"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={subLabelClass}>Color</label>
                      <input
                        type="text"
                        value={v.color}
                        onChange={(e) =>
                          updateVariant(index, "color", e.target.value)
                        }
                        className={`${inputClass} py-1.5`}
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label className={subLabelClass}>Contextura Física</label>
                      <CustomSelect
                        value={v.contextura}
                        onChange={(val) =>
                          updateVariant(index, "contextura", val)
                        }
                        options={[
                          { value: "MUJER", label: "Mujer" },
                          { value: "HOMBRE", label: "Hombre" },
                        ]}
                        ariaLabel="Contextura Física"
                        buttonClassName="rounded-mimo-md bg-mimo-surface-container-lowest py-1.5 dark:bg-mimo-surface-container-lowest-dark"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label className={subLabelClass}>Stock</label>
                      <input
                        type="number"
                        value={v.stock}
                        onChange={(e) =>
                          updateVariant(index, "stock", e.target.value)
                        }
                        className={`${inputClass} py-1.5 font-mono text-mono-sm tabular-nums`}
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label className={subLabelClass}>% Oferta</label>
                      <input
                        type="number"
                        value={v.salePct || ""}
                        onChange={(e) =>
                          updateVariant(index, "salePct", e.target.value)
                        }
                        className={`${inputClass} py-1.5 font-mono text-mono-sm tabular-nums`}
                        placeholder="0"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-6">
                      <label className={subLabelClass}>SKU (opcional)</label>
                      <input
                        type="text"
                        value={v.sku}
                        onChange={(e) =>
                          updateVariant(index, "sku", e.target.value)
                        }
                        className={`${inputClass} py-1.5 font-mono text-mono-sm`}
                        placeholder="Autogenerado"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeVariant(index)}
                    aria-label="Eliminar variante"
                    className="flex h-9 w-9 shrink-0 items-center justify-center self-end rounded-full text-mimo-error hover:bg-mimo-error-container sm:self-auto dark:text-mimo-error-dark dark:hover:bg-mimo-error-container-dark"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Derecha: precio + imagen */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          {/* Precio */}
          <section className="flex flex-col gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
            <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Precio
            </h2>
            <div>
              <label htmlFor="basePrice" className={labelClass}>
                Precio base (ARS)
              </label>
              <input
                id="basePrice"
                type="number"
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                className={`${inputClass} font-mono tabular-nums`}
                placeholder="68900"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="salePct" className={labelClass}>
                  % Oferta
                </label>
                <input
                  id="salePct"
                  type="number"
                  value={salePct}
                  onChange={(e) => setSalePct(e.target.value)}
                  className={`${inputClass} font-mono tabular-nums`}
                  placeholder="0"
                />
              </div>
              <div>
                <label htmlFor="saleEndsAt" className={labelClass}>
                  Hasta
                </label>
                <input
                  id="saleEndsAt"
                  type="date"
                  value={saleEndsAt}
                  onChange={(e) => setSaleEndsAt(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Imagen */}
          <section className="flex flex-col gap-4 rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-5 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
            <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Imagen principal
            </h2>
            {imageUrl && (
              <div className="relative aspect-square w-full overflow-hidden rounded-mimo-md border border-mimo-outline-variant dark:border-mimo-outline-variant-dark">
                <img
                  src={imageUrl}
                  alt="Vista previa"
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <label
              className={`flex h-11 cursor-pointer items-center justify-center rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest font-label text-label-lg text-mimo-on-surface hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark ${
                uploading ? "pointer-events-none opacity-60" : ""
              }`}
            >
              {uploading
                ? "Subiendo..."
                : imageUrl
                  ? "Cambiar imagen"
                  : "Subir imagen"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file);
                }}
              />
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className={`${inputClass} text-xs`}
              placeholder="O pegá una URL manualmente..."
            />
          </section>
        </div>
      </div>

      {/* Botones */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push("/admin/productos")}
          className="inline-flex h-11 items-center justify-center rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-6 font-label text-label-lg text-mimo-on-surface hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="mimo-btn-primary h-11 px-6 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading
            ? "Guardando..."
            : isEditing
              ? "Guardar cambios"
              : "Crear producto"}
        </button>
      </div>
    </form>
  );
}