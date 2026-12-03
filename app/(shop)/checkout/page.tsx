// app/(shop)/checkout/page.tsx
"use client";

import { useState } from "react";
import { useCartStore } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotal, clearCart } = useCartStore();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Estados de formulario
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [shippingMethod, setShippingMethod] = useState("PICKUP");

  if (items.length === 0) {
    return <div className="container-page py-20 text-center"><h1>Tu carrito está vacío.</h1></div>;
  }

  const handleFinish = async () => {
    setLoading(true);
    // TODO: Acá llamamos a la API que crea la preferencia de MercadoPago
    // Por ahora, simulamos el proceso.
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          customer: { email, name, phone },
          shipping: { method: shippingMethod, address, city, postalCode },
        }),
      });

    const data = await res.json();
      
      // Nuestro backend envuelve la respuesta en { ok: true, data: { init_point: "..." } }
      if (data.ok && data.data && data.data.init_point) {
        // Redirigir a MercadoPago
        clearCart();
        window.location.href = data.data.init_point;
      } else {
        console.error("Respuesta del servidor:", data);
        alert("Error al crear el pago. Revisá los datos.");
      }
    } catch (error) {
      console.error(error);
      alert("Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center dark:text-white">Finalizar Compra</h1>
      
      {/* Indicador de pasos */}
      <div className="flex justify-center mb-12">
        <div className="flex items-center gap-4 text-sm font-medium">
          <span className={step >= 1 ? "text-brand-600 dark:text-brand-400" : "text-gray-400 dark:text-gray-600"}>1. Tus Datos</span>
          <span className="text-gray-300 dark:text-gray-700">→</span>
          <span className={step >= 2 ? "text-brand-600 dark:text-brand-400" : "text-gray-400 dark:text-gray-600"}>2. Envío</span>
          <span className="text-gray-300 dark:text-gray-700">→</span>
          <span className={step >= 3 ? "text-brand-600 dark:text-brand-400" : "text-gray-400 dark:text-gray-600"}>3. Pago</span>
        </div>
      </div>

            <div className="max-w-2xl mx-auto">
        {/* PASO 1: DATOS */}
        {step === 1 && (
          <div className="card p-6 space-y-4 animate-in fade-in dark:border-gray-800 dark:bg-gray-900">
            <h2 className="text-xl font-bold mb-4 dark:text-white">Tus Datos</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-300">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input" placeholder="tu@email.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-300">Nombre completo</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} className="input" placeholder="Juan Pérez" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-300">Teléfono</label>
              <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="input" placeholder="11 2345-6789" />
            </div>
            <Button onClick={() => setStep(2)} className="w-full mt-4" disabled={!email || !name || !phone}>
              Continuar al envío
            </Button>
            
            {/* BOTÓN CANCELAR PASO 1 */}
            <Button 
              variant="ghost" 
              className="w-full text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 dark:hover:text-red-400"
              onClick={() => router.back()}
            >
              Cancelar y volver
            </Button>
          </div>
        )}

        {/* PASO 2: ENVÍO */}
        {step === 2 && (
          <div className="card p-6 space-y-4 animate-in fade-in dark:border-gray-800 dark:bg-gray-900">
            <h2 className="text-xl font-bold mb-4 dark:text-white">Método de Envío</h2>
            
            <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer dark:border-gray-700">
              <input type="radio" name="shipping" checked={shippingMethod === "PICKUP"} onChange={() => setShippingMethod("PICKUP")} />
              <div>
                <span className="font-semibold block dark:text-white">Retiro en local (Gratis)</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">Av. Corrientes 1234, CABA</span>
              </div>
            </label>
            
            <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer dark:border-gray-700">
              <input type="radio" name="shipping" checked={shippingMethod === "CORREO_ARGENTINO"} onChange={() => setShippingMethod("CORREO_ARGENTINO")} />
              <div>
                <span className="font-semibold block dark:text-white">Envío a domicilio</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">Calcularemos el costo según tu código postal</span>
              </div>
            </label>

            {shippingMethod === "CORREO_ARGENTINO" && (
              <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-300">Dirección</label>
                  <input type="text" value={address} onChange={e => setAddress(e.target.value)} className="input" placeholder="Calle y número" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-300">Ciudad</label>
                    <input type="text" value={city} onChange={e => setCity(e.target.value)} className="input" placeholder="Ciudad" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-300">Código Postal</label>
                    <input type="text" value={postalCode} onChange={e => setPostalCode(e.target.value)} className="input" placeholder="1234" />
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4 mt-6">
              <Button variant="outline" onClick={() => setStep(1)} className="w-1/3 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:bg-transparent">Atrás</Button>
              <Button onClick={() => setStep(3)} className="w-2/3" disabled={shippingMethod === "CORREO_ARGENTINO" && (!address || !city || !postalCode)}>
                Continuar al pago
              </Button>
            </div>

            {/* BOTÓN CANCELAR PASO 2 */}
            <Button 
              variant="ghost" 
              className="w-full text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 dark:hover:text-red-400"
              onClick={() => router.back()}
            >
              Cancelar y volver
            </Button>
          </div>
        )}

        {/* PASO 3: PAGO */}
        {step === 3 && (
          <div className="card p-6 space-y-4 animate-in fade-in dark:border-gray-800 dark:bg-gray-900">
            <h2 className="text-xl font-bold mb-4 dark:text-white">Resumen de Pago</h2>
            
            <div className="bg-gray-50 p-4 rounded-lg space-y-2 mb-6 dark:bg-gray-800/50">
              <div className="flex justify-between font-bold text-lg dark:text-white">
                <span>Total a pagar:</span>
                <span>{formatPrice(getTotal())}</span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Serás redirigido a Mercado Pago para completar el pago de forma segura.</p>
            </div>

            <div className="space-y-4">
              <div className="flex gap-4">
                <Button 
                  variant="outline" 
                  onClick={() => setStep(2)} 
                  className="w-1/3 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:bg-transparent"
                >
                  Atrás
                </Button>
                <Button onClick={handleFinish} className="w-2/3" disabled={loading}>
                  {loading ? "Procesando..." : "Pagar con Mercado Pago"}
                </Button>
              </div>
              
              {/* BOTÓN CANCELAR PASO 3 */}
              <Button 
                variant="ghost" 
                className="w-full text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                onClick={() => router.back()}
              >
                Cancelar y volver
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}