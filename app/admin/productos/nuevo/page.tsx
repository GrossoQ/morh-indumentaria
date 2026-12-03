// app/admin/productos/nuevo/page.tsx
import { ProductForm } from "@/components/admin/product-form";

export default function NewProductPage() {
  return (
    <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Nuevo Producto</h1>
      <ProductForm />
    </div>
  );
}