// components/admin/product-form.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";

type VariantForm = {
  id?: string;
  size: string;
  color: string;
  sku: string;
  stock: string;
  salePct?: string;
  contextura: string;
};

export function ProductForm({ initialData }: { initialData?: any }) {
  const router = useRouter();
  const isEditing = !!initialData;

  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [garmentType, setGarmentType] = useState(initialData?.garmentType || "JACKET");
  const [gender, setGender] = useState(initialData?.gender || "UNISEX");
  const [fabric, setFabric] = useState(initialData?.fabric || "Microfibra");
  const [basePrice, setBasePrice] = useState(initialData?.basePrice?.toString() || "");
  const [imageUrl, setImageUrl] = useState(initialData?.images?.[0]?.url || "");
  const [status, setStatus] = useState(initialData?.status || "ACTIVE");
  const [loading, setLoading] = useState(false);

  const [variants, setVariants] = useState<VariantForm[]>(
    initialData?.variants?.map((v: any) => ({
      id: v.id,
      size: v.size,
      color: v.color,
      sku: v.sku,
      stock: v.stock?.toString() || "0",
      contextura: v.contextura || "MUJER",
    })) || [{ size: "M", color: "Único", sku: "", stock: "0", contextura: "MUJER" }]
  );

  const [salePrice, setSalePrice] = useState(initialData?.salePrice?.toString() || "");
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
    setVariants([...variants, { 
      size: "M", 
      color: garmentType === "JACKET" ? "Único" : "Blanco", 
      sku: "", 
      stock: "0", 
      contextura: "MUJER"
    }]);
  };

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const updateVariant = (index: number, field: keyof VariantForm, value: any) => {
    const newVariants = [...variants];
    newVariants[index] = { ...newVariants[index], [field]: value };
    setVariants(newVariants);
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
        finalVariants = [{ size: "Único", color: "Único", sku: `${slug}-unico`, stock: "0", contextura: "MUJER" }];
      }

      const method = isEditing ? "PUT" : "POST";
      const bodyData = {
        ...(isEditing && { id: initialData.id }),
        name,
        slug,
        description,
        garmentType,
        gender,
        fabric,
        basePrice: Number(basePrice) || 0,
        salePrice: salePrice ? Number(salePrice) : null,
        saleEndsAt: saleEndsAt || null,
        salePct: salePct ? Number(salePct) : null,
        imageUrl,
        status,
        variants: finalVariants.map(v => ({
          size: v.size,
          color: v.color || "Único",
          contextura: v.contextura || "MUJER",
          salePct: v.salePct ? Number(v.salePct) : null,
          sku: v.sku || `${slug}-${v.size}-${(v.color || "unico").replace(/\s+/g, '')}`.toUpperCase(),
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

  const fabricOptions = garmentType === "JACKET" 
    ? ["Microfibra", "Arciel Rígido", "Arciel Expandex"]
    : ["Arciel Rígido", "Arciel Expandex"];

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {/* Datos Básicos */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm space-y-4 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-lg font-bold text-gray-900 border-b pb-2 dark:text-white dark:border-gray-800">Datos Básicos</h2>
        
        {/* CAMBIO: grid-cols-1 en celular, grid-cols-2 en desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Nombre del Producto</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className="input mt-1" required placeholder="Ej: Minnie Azul" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Descripción</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} className="input mt-1 h-24" required />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Tipo de Prenda</label>
            <select value={garmentType} onChange={e => setGarmentType(e.target.value)} className="input mt-1">
              <option value="JACKET">Chaqueta (JACKET)</option>
              <option value="PANTS">Pantalón (PANTS)</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Estilo</label>
            <select value={gender} onChange={e => setGender(e.target.value)} className="input mt-1">
              <option value="UNISEX">Unisex</option>
              <option value="FEMENINO">Femenino</option>
              <option value="MASCULINO">Masculino</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Tela</label>
            <select value={fabric} onChange={e => setFabric(e.target.value)} className="input mt-1">
              {fabricOptions.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Precio Base (en pesos)</label>
            <input type="number" value={basePrice} onChange={e => setBasePrice(e.target.value)} className="input mt-1" placeholder="Ej: 14500" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">% de Oferta (opcional)</label>
            <input 
              type="number" 
              value={salePct} 
              onChange={e => setSalePct(e.target.value)} 
              className="input mt-1" 
              placeholder="Ej: 10 (dejar vacío si no hay oferta)"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Oferta válida hasta</label>
            <input 
              type="date" 
              value={saleEndsAt} 
              onChange={e => setSaleEndsAt(e.target.value)} 
              className="input mt-1" 
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Imagen Principal</label>
            <div className="mt-1 flex items-center gap-4">
              {imageUrl && (
                <div className="relative h-20 w-20 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                  <img src={imageUrl} alt="Vista previa" className="h-full w-full object-cover" />
                </div>
              )}
              <label className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800">
                {imageUrl ? "Cambiar Imagen" : "Subir Imagen"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const formData = new FormData();
                    formData.append("file", file);
                    try {
                      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
                      const data = await res.json();
                      if (data.url) setImageUrl(data.url);
                      else alert(data.error || "Error al subir la imagen");
                    } catch (err) {
                      alert("Error de conexión al subir la imagen");
                    }
                  }}
                />
              </label>
            </div>
            <input 
              type="url" 
              value={imageUrl} 
              onChange={e => setImageUrl(e.target.value)} 
              className="input mt-2 text-xs" 
              placeholder="O pegá una URL manualmente..."
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Estado</label>
            <select value={status} onChange={e => setStatus(e.target.value)} className="input mt-1">
              <option value="ACTIVE">Activo</option>
              <option value="HIDDEN">Oculto</option>
            </select>
          </div>
        </div>
      </div>

      {/* Variantes */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between border-b pb-2 mb-4 dark:border-gray-800">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Variantes (Talles y Colores)</h2>
          <Button type="button" variant="outline" size="sm" onClick={addVariant} className="dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:bg-transparent">
            <Plus className="h-4 w-4 mr-1 sm:mr-2" /> Agregar
          </Button>
        </div>
        
        <div className="space-y-4">
          {variants.map((v, index) => (
            // CAMBIO: en celular se apilan los inputs, en desktop es flex
            <div key={index} className="rounded-lg p-3 bg-gray-50 dark:bg-gray-800/50 flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="grid grid-cols-2 gap-3 sm:flex-1 sm:flex sm:gap-3">
                <div className="sm:flex-1">
                  <label className="text-xs text-gray-500 dark:text-gray-400">Talle</label>
                  <select value={v.size} onChange={e => updateVariant(index, "size", e.target.value)} className="input py-1.5 mt-1 dark:bg-gray-900 dark:border-gray-700 dark:text-white">
                    {["S", "M", "L", "XL", "XXL", "Único"].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="sm:flex-1">
                  <label className="text-xs text-gray-500 dark:text-gray-400">Color</label>
                  <input type="text" value={v.color} onChange={e => updateVariant(index, "color", e.target.value)} className="input py-1.5 mt-1 dark:bg-gray-900 dark:border-gray-700 dark:text-white" />
                </div>
                <div className="sm:flex-1">
                  <label className="text-xs text-gray-500 dark:text-gray-400">Sexo</label>
                  <select value={v.contextura} onChange={e => updateVariant(index, "contextura", e.target.value)} className="input py-1.5 mt-1 dark:bg-gray-900 dark:border-gray-700 dark:text-white">
                    <option value="MUJER">Mujer</option>
                    <option value="HOMBRE">Hombre</option>
                  </select>
                </div>
                <div className="sm:flex-1">
                  <label className="text-xs text-gray-500 dark:text-gray-400">SKU (opcional)</label>
                  <input type="text" value={v.sku} onChange={e => updateVariant(index, "sku", e.target.value)} className="input py-1.5 mt-1 dark:bg-gray-900 dark:border-gray-700 dark:text-white" placeholder="Autogenerado" />
                </div>
                <div className="sm:w-24">
                  <label className="text-xs text-gray-500 dark:text-gray-400">% Oferta</label>
                  <input 
                    type="number" 
                    value={v.salePct || ""} 
                    onChange={e => updateVariant(index, "salePct", e.target.value)} 
                    className="input py-1.5 mt-1 dark:bg-gray-900 dark:border-gray-700 dark:text-white" 
                    placeholder="0"
                  />
                </div>
              </div>
              <button type="button" onClick={() => removeVariant(index)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg dark:text-red-400 dark:hover:bg-red-950/50 self-end sm:self-auto shrink-0">
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={() => router.push("/admin/productos")} className="dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:bg-transparent">
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Guardando..." : isEditing ? "Guardar Cambios" : "Crear Producto"}
        </Button>
      </div>
    </form>
  );
}