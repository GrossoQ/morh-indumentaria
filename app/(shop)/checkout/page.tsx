// app/(shop)/checkout/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import {
  Check,
  ChevronDown,
  Store,
  Truck,
  ShieldCheck,
  Lock,
  ArrowLeft,
  User,
  MapPin,
  CreditCard,
} from "lucide-react";
import { useCartStore } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils";

type ShippingMethod = "PICKUP" | "CORREO_ARGENTINO";

const STEPS = ["Tus datos", "Envío", "Pago"];

const labelClass =
  "mb-1.5 block font-label text-label-sm text-mimo-on-surface dark:text-mimo-on-surface-dark";
const inputClass =
  "w-full rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low px-3.5 py-2.5 font-body text-body-md text-mimo-on-surface placeholder:text-mimo-on-surface-variant focus:border-mimo-primary focus:outline-none focus:ring-2 focus:ring-mimo-primary/20 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:text-mimo-on-surface-dark dark:placeholder:text-mimo-on-surface-variant-dark";
const primaryBtn =
  "mimo-btn-primary h-12 w-full text-base disabled:cursor-not-allowed disabled:opacity-50";
const secondaryBtn =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-6 font-label text-label-lg text-mimo-on-surface transition-colors duration-150 hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark";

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
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-mono-sm ${
                  done || current
                    ? "bg-mimo-primary text-mimo-on-primary dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark"
                    : "bg-mimo-surface-container text-mimo-on-surface-variant dark:bg-mimo-surface-container-dark dark:text-mimo-on-surface-variant-dark"
                }`}
              >
                {done ? <Check className="h-4 w-4" aria-hidden="true" /> : n}
              </span>
              <span
                className={`font-label text-label-lg ${
                  current ? "inline" : "hidden sm:inline"
                } ${
                  done || current
                    ? "text-mimo-on-surface dark:text-mimo-on-surface-dark"
                    : "text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark"
                }`}
              >
                {label}
              </span>
            </div>
            {n < STEPS.length && (
              <span
                aria-hidden="true"
                className="h-px w-6 bg-mimo-outline-variant sm:w-10 dark:bg-mimo-outline-variant-dark"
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
        <div className="mx-auto h-8 w-48 animate-pulse rounded-full bg-mimo-surface-container dark:bg-mimo-surface-container-dark" />
        <div className="mx-auto mt-8 h-64 max-w-2xl animate-pulse rounded-mimo-xl bg-mimo-surface-container-low dark:bg-mimo-surface-container-low-dark" />
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="container-page py-12 sm:py-20">
        <div className="mx-auto max-w-md rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-lowest p-6 text-center shadow-mimo sm:p-8 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-mimo-primary-container text-mimo-on-primary-container dark:bg-mimo-primary-container-dark dark:text-mimo-on-primary-container-dark">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mb-2 font-headline text-headline-lg-mobile text-mimo-on-surface sm:text-headline-lg dark:text-mimo-on-surface-dark">
            Iniciá sesión para continuar
          </h1>
          <p className="mb-6 font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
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
            className="mt-5 inline-block font-body text-body-sm text-mimo-on-surface-variant hover:underline dark:text-mimo-on-surface-variant-dark"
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
        <h1 className="mb-2 font-headline text-headline-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
          Tu carrito está vacío
        </h1>
        <p className="mb-6 font-body text-body-md text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
          Agregá productos para poder finalizar la compra.
        </p>
        <Link href="/productos" className="mimo-btn-primary h-12">
          Ver productos
        </Link>
      </div>
    );
  }

  const total = getTotal();
  const isDelivery = shippingMethod === "CORREO_ARGENTINO";

  const handleFinish = async () => {
    if (loading) return;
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
        window.location.href = data.data.init_point;
        return;
      }
      console.error("Respuesta del servidor:", data);
      setError(
        data.error ||
          "No pudimos crear el pago. Revisá los datos e intentá de nuevo."
      );
    } catch (e) {
      console.error(e);
      setError("Error de conexión. Revisá tu internet e intentá de nuevo.");
    }
    setLoading(false);
  };

  /* ---------- Resumen del pedido ---------- */
  const summaryItems = (
    <ul className="divide-y divide-mimo-outline-variant dark:divide-mimo-outline-variant-dark">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-mimo-md border border-mimo-outline-variant bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark">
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
            <span className="absolute -right-0 -top-0 flex h-5 min-w-[20px] items-center justify-center rounded-bl-md bg-mimo-primary px-1 font-body text-label-sm text-mimo-on-primary dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark">
              {item.quantity}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 font-headline text-body-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
              {item.title}
            </p>
            <p className="font-body text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
              {[
                item.jacketSize && `Chaq. ${item.jacketSize}`,
                item.pantsSize && `Pant. ${item.pantsSize}`,
                item.capSize && `Cofia ${item.capSize}`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <span className="shrink-0 font-headline text-title-md tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
            {formatPrice(item.price * item.quantity)}
          </span>
        </li>
      ))}
    </ul>
  );

  const summaryTotals = (
    <div className="mt-4 space-y-2 border-t border-mimo-outline-variant pt-4 dark:border-mimo-outline-variant-dark">
      <div className="flex justify-between font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
        <span>Subtotal</span>
        <span className="tabular-nums">{formatPrice(total)}</span>
      </div>
      <div className="flex justify-between font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
        <span>Envío</span>
        <span>{isDelivery ? "A coordinar" : "Gratis"}</span>
      </div>
      <div className="flex justify-between pt-1 font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
        <span>Total</span>
        <span className="tabular-nums">{formatPrice(total)}</span>
      </div>
    </div>
  );

  return (
    <div className="container-page py-6 sm:py-10">
      {/* Breadcrumb / volver */}
      <Link
        href="/carrito"
        className="mb-4 inline-flex items-center gap-1.5 font-label text-label-lg text-mimo-primary hover:underline sm:mb-6 dark:text-mimo-primary-dark"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Volver al carrito
      </Link>

      <h1 className="mb-4 text-center font-headline text-headline-lg-mobile text-mimo-on-surface sm:mb-6 sm:text-headline-lg dark:text-mimo-on-surface-dark">
        Finalizá tu compra
      </h1>

      <Stepper step={step} />

      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Resumen en mobile (desplegable) */}
        <details className="group rounded-mimo-lg border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 lg:hidden dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2 font-headline text-body-md text-mimo-primary dark:text-mimo-primary-dark">
              Ver resumen del pedido
              <ChevronDown
                className="h-4 w-4 transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </span>
            <span className="font-headline text-title-md tabular-nums text-mimo-on-surface dark:text-mimo-on-surface-dark">
              {formatPrice(total)}
            </span>
          </summary>
          <div className="mt-4">
            {summaryItems}
            {summaryTotals}
          </div>
        </details>

        {/* Formulario (7 cols) */}
        <div className="min-w-0 lg:col-span-7">
          {/* PASO 1: DATOS */}
          {step === 1 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                goTo(2);
              }}
              className="space-y-4 rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
            >
              <div className="flex items-center gap-2.5">
                <User
                  className="h-5 w-5 text-mimo-primary dark:text-mimo-primary-dark"
                  aria-hidden="true"
                />
                <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  1. Datos de contacto
                </h2>
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>
                  Email
                </label>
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
                <label htmlFor="name" className={labelClass}>
                  Nombre completo
                </label>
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
                <label htmlFor="phone" className={labelClass}>
                  Teléfono
                </label>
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
                  className="block py-2 text-center font-body text-body-sm text-mimo-on-surface-variant hover:text-mimo-error dark:text-mimo-on-surface-variant-dark dark:hover:text-mimo-error-dark"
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
              className="space-y-4 rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark"
            >
              <div className="flex items-center gap-2.5">
                <MapPin
                  className="h-5 w-5 text-mimo-primary dark:text-mimo-primary-dark"
                  aria-hidden="true"
                />
                <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  2. Método de envío
                </h2>
              </div>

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
                    className={`flex cursor-pointer items-start gap-3 rounded-mimo-lg border p-3 transition-colors sm:p-4 ${
                      active
                        ? "border-2 border-mimo-primary bg-mimo-primary-container/20 dark:border-mimo-primary-dark dark:bg-mimo-primary-container-dark/20"
                        : "border-mimo-outline-variant bg-mimo-surface-container-low hover:border-mimo-primary dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-low-dark dark:hover:border-mimo-primary-dark"
                    }`}
                  >
                    <input
                      type="radio"
                      name="shipping"
                      checked={active}
                      onChange={() => setShippingMethod(opt.value)}
                      className="mt-1 h-4 w-4 shrink-0 accent-[#24657E]"
                    />
                    <Icon
                      className="mt-0.5 h-5 w-5 shrink-0 text-mimo-primary dark:text-mimo-primary-dark"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <span className="block font-headline text-body-md text-mimo-on-surface dark:text-mimo-on-surface-dark">
                        {opt.title}
                      </span>
                      <span className="font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                        {opt.desc}
                      </span>
                    </div>
                  </label>
                );
              })}

              {isDelivery && (
                <div className="space-y-4 border-t border-mimo-outline-variant pt-4 dark:border-mimo-outline-variant-dark">
                  <div>
                    <label htmlFor="address" className={labelClass}>
                      Dirección
                    </label>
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
                      <label htmlFor="city" className={labelClass}>
                        Ciudad
                      </label>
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
                      <label htmlFor="postalCode" className={labelClass}>
                        Código postal
                      </label>
                      <input
                        id="postalCode"
                        type="text"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        className={`${inputClass} font-mono`}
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
                <button
                  type="button"
                  onClick={() => goTo(1)}
                  className={secondaryBtn}
                >
                  Atrás
                </button>
                <Link
                  href="/carrito"
                  className="block py-2 text-center font-body text-body-sm text-mimo-on-surface-variant hover:text-mimo-error dark:text-mimo-on-surface-variant-dark dark:hover:text-mimo-error-dark"
                >
                  Cancelar y volver al carrito
                </Link>
              </div>
            </form>
          )}

          {/* PASO 3: PAGO */}
          {step === 3 && (
            <div className="space-y-4 rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-lowest p-4 shadow-mimo sm:p-6 dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
              <div className="flex items-center gap-2.5">
                <CreditCard
                  className="h-5 w-5 text-mimo-primary dark:text-mimo-primary-dark"
                  aria-hidden="true"
                />
                <h2 className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  3. Revisá y pagá
                </h2>
              </div>

              <dl className="space-y-3 rounded-mimo-lg bg-mimo-surface-container-low p-4 font-body text-body-sm dark:bg-mimo-surface-container-low-dark">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <dt className="font-label text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      Contacto
                    </dt>
                    <dd className="mt-0.5 break-words text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      {name} · {email}
                      <br />
                      {phone}
                    </dd>
                  </div>
                  <button
                    type="button"
                    onClick={() => goTo(1)}
                    className="shrink-0 font-label text-label-sm text-mimo-primary hover:underline dark:text-mimo-primary-dark"
                  >
                    Editar
                  </button>
                </div>
                <div className="flex items-start justify-between gap-3 border-t border-mimo-outline-variant pt-3 dark:border-mimo-outline-variant-dark">
                  <div className="min-w-0">
                    <dt className="font-label text-label-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                      Envío
                    </dt>
                    <dd className="mt-0.5 break-words text-mimo-on-surface dark:text-mimo-on-surface-dark">
                      {isDelivery
                        ? `${address}, ${city} (CP ${postalCode})`
                        : "Retiro en local"}
                    </dd>
                  </div>
                  <button
                    type="button"
                    onClick={() => goTo(2)}
                    className="shrink-0 font-label text-label-sm text-mimo-primary hover:underline dark:text-mimo-primary-dark"
                  >
                    Editar
                  </button>
                </div>
              </dl>

              <div className="flex items-center justify-between">
                <span className="font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
                  Total a pagar
                </span>
                <span className="font-headline text-headline-lg-mobile tabular-nums text-mimo-primary sm:text-headline-lg dark:text-mimo-primary-dark">
                  {formatPrice(total)}
                </span>
              </div>

              <p className="flex items-start gap-2 font-body text-body-sm text-mimo-on-surface-variant dark:text-mimo-on-surface-variant-dark">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-mimo-primary dark:text-mimo-primary-dark"
                  aria-hidden="true"
                />
                Vas a ser redirigido a Mercado Pago para completar el pago de
                forma segura.
              </p>

              {error && (
                <p
                  role="alert"
                  className="rounded-mimo-lg bg-mimo-error-container p-3 font-body text-body-sm text-mimo-on-error-container dark:bg-mimo-error-container-dark dark:text-mimo-on-error-container-dark"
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
                  <Lock className="h-4 w-4" aria-hidden="true" />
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
                  className="block py-2 text-center font-body text-body-sm text-mimo-on-surface-variant hover:text-mimo-error dark:text-mimo-on-surface-variant-dark dark:hover:text-mimo-error-dark"
                >
                  Cancelar y volver al carrito
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Resumen en desktop (5 cols, sticky) */}
        <aside className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-24 rounded-mimo-xl border border-mimo-outline-variant bg-mimo-surface-container-lowest p-6 shadow-mimo dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark">
            <h2 className="mb-4 font-headline text-title-lg text-mimo-on-surface dark:text-mimo-on-surface-dark">
              Resumen de tu pedido
            </h2>
            {summaryItems}
            {summaryTotals}
          </div>
        </aside>
      </div>
    </div>
  );
}