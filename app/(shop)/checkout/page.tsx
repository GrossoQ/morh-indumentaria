// app/(shop)/checkout/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { Check, ChevronDown, Store, Truck, ShieldCheck, Lock } from "lucide-react";
import { useCartStore } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils";

type ShippingMethod = "PICKUP" | "CORREO_ARGENTINO";

const STEPS = ["Tus datos", "Envío", "Pago"];

const labelClass =
  "mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300";
const inputClass = "input text-base sm:text-sm";
const primaryBtn =
  "btn-primary flex h-12 w-full items-center justify-center text-base disabled:cursor-not-allowed disabled:opacity-50";
const secondaryBtn =
  "flex h-12 w-full items-center justify-center rounded-lg border border-gray-300 bg-white text-base font-medium text-gray-800 hover:bg-gray-50 dark:border-gray-700 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800";

function Stepper({ step }: { step: number }) {
  return (
    <ol className="mb-6 flex items-center justify-center gap-2 sm:mb-10 sm:gap-4">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const done = step > n;
        const current = step === n;
        return (
          <li key={label} className="flex items-center gap-2 sm:gap-4">
            <div
              className="flex items-center gap-2"
              aria-current={current ? "step" : undefined}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  done || current
                    ? "bg-brand-600 text-white"
                    : "bg-gray-200 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
                }`}
              >
                {done ? <Check className="h-4 w-4" aria-hidden="true" /> : n}
              </span>
              <span
                className={`text-sm font-medium ${
                  current ? "inline" : "hidden sm:inline"
                } ${
                  done || current
                    ? "text-gray-900 dark:text-white"
                    : "text-gray-400 dark:text-gray-600"
                }`}
              >
                {label}
              </span>
            </div>
            {n < STEPS.length && (
              <span
                aria-hidden="true"
                className="h-px w-6 bg-gray-300 sm:w-10 dark:bg-gray-700"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function CheckoutPage() {
  const { data: session, status } = useSession();
  const { items, getTotal } = useCartStore();

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [shippingMethod, setShippingMethod] =
    useState<ShippingMethod>("PICKUP");

  useEffect(() => {
    if (session?.user) {
      setEmail((prev) => prev || session.user?.email || "");
      setName((prev) => prev || session.user?.name || "");
    }
  }, [session]);

  const goTo = (n: number) => {
    setError("");
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!mounted || status === "loading") {
    return (
      <div className="container-page py-8">
        <div className="mx-auto h-8 w-48 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
        <div className="mx-auto mt-8 h-64 max-w-2xl animate-pulse rounded-xl bg-gray-100 dark:bg-gray-900" />
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="container-page py-12 sm:py-20">
        <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm sm:p-8 dark:border-gray-800 dark:bg-gray-900">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
            Iniciá sesión para continuar
          </h1>
          <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
            Para finalizar tu compra necesitás iniciar sesión o crear una cuenta.
            Tu carrito va a seguir guardado.
          </p>
          <div className="space-y-3">
            <Link href="/login?callbackUrl=/checkout" className={primaryBtn}>
              Iniciar sesión
            </Link>
            <Link
              href="/registro?callbackUrl=/checkout"
              className={secondaryBtn}
            >
              Crear cuenta
            </Link>
          </div>
          <Link
            href="/carrito"
            className="mt-5 inline-block text-sm text-gray-500 hover:underline dark:text-gray-400"
          >
            Volver al carrito
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-16 text-center sm:py-20">
        <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
          Tu carrito está vacío
        </h1>
        <p className="mb-6 text-gray-500 dark:text-gray-400">
          Agregá productos para poder finalizar la compra.
        </p>
        <Link href="/productos" className={`${primaryBtn} mx-auto sm:w-auto sm:px-8`}>
          Ver productos
        </Link>
      </div>
    );
  }

  const total = getTotal();
  const isDelivery = shippingMethod === "CORREO_ARGENTINO";

  const handleFinish = async () => {
    if (loading) return; // evita doble clic
    setLoading(true);
    setError("");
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

      if (data.ok && data.data?.init_point) {
        // El carrito NO se vacía acá: se vacía en la página de éxito,
        // así no se pierde si el pago falla o el cliente vuelve atrás.
        window.location.href = data.data.init_point;
        return; // mantiene el botón deshabilitado durante la redirección
      }
      console.error("Respuesta del servidor:", data);
      setError(
        data.error || "No pudimos crear el pago. Revisá los datos e intentá de nuevo."
      );
    } catch (e) {
      console.error(e);
      setError("Error de conexión. Revisá tu internet e intentá de nuevo.");
    }
    setLoading(false);
  };

  /* ---------- Resumen del pedido ---------- */
  const summaryItems = (
    <ul className="divide-y divide-gray-100 dark:divide-gray-800">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-800">
            {item.imageUrl && (
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                sizes="56px"
                className="object-cover"
                unoptimized
              />
            )}
            <span className="absolute -right-0 -top-0 flex h-5 min-w-[20px] items-center justify-center rounded-bl-md bg-gray-700 px-1 text-[10px] font-bold text-white">
              {item.quantity}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm font-medium text-gray-900 dark:text-gray-100">
              {item.title}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {[
                item.jacketSize && `Chaq. ${item.jacketSize}`,
                item.pantsSize && `Pant. ${item.pantsSize}`,
                item.capSize && `Cofia ${item.capSize}`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <span className="shrink-0 text-sm font-semibold text-gray-900 dark:text-white">
            {formatPrice(item.price * item.quantity)}
          </span>
        </li>
      ))}
    </ul>
  );

  const summaryTotals = (
    <div className="mt-4 space-y-2 border-t border-gray-200 pt-4 text-sm dark:border-gray-800">
      <div className="flex justify-between text-gray-600 dark:text-gray-400">
        <span>Subtotal</span>
        <span>{formatPrice(total)}</span>
      </div>
      <div className="flex justify-between text-gray-600 dark:text-gray-400">
        <span>Envío</span>
        <span>{isDelivery ? "A coordinar" : "Gratis"}</span>
      </div>
      <div className="flex justify-between pt-1 text-base font-bold text-gray-900 dark:text-white">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>
    </div>
  );

  return (
    <div className="container-page py-6 sm:py-10">
      <h1 className="mb-4 text-center text-2xl font-bold text-gray-900 sm:mb-6 sm:text-3xl dark:text-white">
        Finalizar compra
      </h1>

      <Stepper step={step} />

      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-5 lg:gap-8">
        {/* Resumen en mobile (desplegable) */}
        <details className="card group p-4 lg:hidden dark:border-gray-800 dark:bg-gray-900">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2 text-sm font-medium text-brand-700 dark:text-brand-400">
              Ver resumen del pedido
              <ChevronDown
                className="h-4 w-4 transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </span>
            <span className="font-bold text-gray-900 dark:text-white">
              {formatPrice(total)}
            </span>
          </summary>
          <div className="mt-4">
            {summaryItems}
            {summaryTotals}
          </div>
        </details>

        {/* Formulario */}
        <div className="min-w-0 lg:col-span-3">
          {/* PASO 1: DATOS */}
          {step === 1 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                goTo(2);
              }}
              className="card animate-in space-y-4 p-4 fade-in sm:p-6 dark:border-gray-800 dark:bg-gray-900"
            >
              <h2 className="text-lg font-bold text-gray-900 sm:text-xl dark:text-white">
                Tus datos
              </h2>

              <div>
                <label htmlFor="email" className={labelClass}>Email</label>
                <input
                  id="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  placeholder="tu@email.com"
                  required
                />
              </div>
              <div>
                <label htmlFor="name" className={labelClass}>Nombre completo</label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                  placeholder="Juan Pérez"
                  required
                />
              </div>
              <div>
                <label htmlFor="phone" className={labelClass}>Teléfono</label>
                <input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                  placeholder="11 2345-6789"
                  required
                  minLength={8}
                />
              </div>

              <div className="space-y-2 pt-2">
                <button type="submit" className={primaryBtn}>
                  Continuar al envío
                </button>
                <Link
                  href="/carrito"
                  className="block py-2 text-center text-sm text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
                >
                  Cancelar y volver al carrito
                </Link>
              </div>
            </form>
          )}

          {/* PASO 2: ENVÍO */}
          {step === 2 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                goTo(3);
              }}
              className="card animate-in space-y-4 p-4 fade-in sm:p-6 dark:border-gray-800 dark:bg-gray-900"
            >
              <h2 className="text-lg font-bold text-gray-900 sm:text-xl dark:text-white">
                Método de envío
              </h2>

              {(
                [
                  {
                    value: "PICKUP",
                    icon: Store,
                    title: "Retiro en local (gratis)",
                    // TODO: leer la dirección real desde StoreSettings
                    desc: "Av. Corrientes 1234, CABA",
                  },
                  {
                    value: "CORREO_ARGENTINO",
                    icon: Truck,
                    title: "Envío a domicilio",
                    desc: "Coordinamos el costo según tu código postal",
                  },
                ] as const
              ).map((opt) => {
                const active = shippingMethod === opt.value;
                const Icon = opt.icon;
                return (
                  <label
                    key={opt.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors sm:p-4 ${
                      active
                        ? "border-brand-600 bg-brand-50/40 dark:border-brand-500 dark:bg-brand-900/10"
                        : "border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600"
                    }`}
                  >
                    <input
                      type="radio"
                      name="shipping"
                      checked={active}
                      onChange={() => setShippingMethod(opt.value)}
                      className="mt-1 h-4 w-4 shrink-0 text-brand-600"
                    />
                    <Icon
                      className="mt-0.5 h-5 w-5 shrink-0 text-gray-500 dark:text-gray-400"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <span className="block font-semibold text-gray-900 dark:text-white">
                        {opt.title}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {opt.desc}
                      </span>
                    </div>
                  </label>
                );
              })}

              {isDelivery && (
                <div className="space-y-4 border-t border-gray-100 pt-4 dark:border-gray-800">
                  <div>
                    <label htmlFor="address" className={labelClass}>Dirección</label>
                    <input
                      id="address"
                      type="text"
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className={inputClass}
                      placeholder="Calle y número"
                      required
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="city" className={labelClass}>Ciudad</label>
                      <input
                        id="city"
                        type="text"
                        autoComplete="address-level2"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className={inputClass}
                        placeholder="Ciudad"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="postalCode" className={labelClass}>Código postal</label>
                      <input
                        id="postalCode"
                        type="text"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        className={inputClass}
                        placeholder="1234"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-2">
                <button type="submit" className={primaryBtn}>
                  Continuar al pago
                </button>
                <button type="button" onClick={() => goTo(1)} className={secondaryBtn}>
                  Atrás
                </button>
                <Link
                  href="/carrito"
                  className="block py-2 text-center text-sm text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
                >
                  Cancelar y volver al carrito
                </Link>
              </div>
            </form>
          )}

          {/* PASO 3: PAGO */}
          {step === 3 && (
            <div className="card animate-in space-y-4 p-4 fade-in sm:p-6 dark:border-gray-800 dark:bg-gray-900">
              <h2 className="text-lg font-bold text-gray-900 sm:text-xl dark:text-white">
                Revisá y pagá
              </h2>

              <dl className="space-y-3 rounded-lg bg-gray-50 p-4 text-sm dark:bg-gray-800/50">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <dt className="text-xs text-gray-500 dark:text-gray-400">Contacto</dt>
                    <dd className="break-words text-gray-900 dark:text-gray-100">
                      {name} · {email}
                      <br />
                      {phone}
                    </dd>
                  </div>
                  <button
                    type="button"
                    onClick={() => goTo(1)}
                    className="shrink-0 text-brand-600 hover:underline dark:text-brand-400"
                  >
                    Editar
                  </button>
                </div>
                <div className="flex items-start justify-between gap-3 border-t border-gray-200 pt-3 dark:border-gray-700">
                  <div className="min-w-0">
                    <dt className="text-xs text-gray-500 dark:text-gray-400">Envío</dt>
                    <dd className="break-words text-gray-900 dark:text-gray-100">
                      {isDelivery
                        ? `${address}, ${city} (CP ${postalCode})`
                        : "Retiro en local"}
                    </dd>
                  </div>
                  <button
                    type="button"
                    onClick={() => goTo(2)}
                    className="shrink-0 text-brand-600 hover:underline dark:text-brand-400"
                  >
                    Editar
                  </button>
                </div>
              </dl>

              <div className="flex items-center justify-between text-lg font-bold text-gray-900 dark:text-white">
                <span>Total a pagar</span>
                <span>{formatPrice(total)}</span>
              </div>

              <p className="flex items-start gap-2 text-sm text-gray-500 dark:text-gray-400">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400"
                  aria-hidden="true"
                />
                Vas a ser redirigido a Mercado Pago para completar el pago de
                forma segura.
              </p>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300"
                >
                  {error}
                </p>
              )}

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handleFinish}
                  disabled={loading}
                  className={primaryBtn}
                >
                  {loading ? "Procesando..." : "Pagar con Mercado Pago"}
                </button>
                <button
                  type="button"
                  onClick={() => goTo(2)}
                  disabled={loading}
                  className={secondaryBtn}
                >
                  Atrás
                </button>
                <Link
                  href="/carrito"
                  className="block py-2 text-center text-sm text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
                >
                  Cancelar y volver al carrito
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Resumen en desktop (fijo a la derecha) */}
        <aside className="hidden lg:col-span-2 lg:block">
          <div className="card sticky top-24 p-6 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">
              Tu pedido
            </h2>
            {summaryItems}
            {summaryTotals}
          </div>
        </aside>
      </div>
    </div>
  );
}