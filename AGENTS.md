# MORH Indumentaria

Tienda online con panel de admin. Next.js (App Router), TypeScript, Tailwind, Prisma + PostgreSQL, NextAuth, Zustand, Zod, Mercado Pago, Resend, Cloudinary.
Responde en español.

## Mapa (puede estar desactualizado: el código manda)
- `app/(shop)/`: tienda (Home, catálogo, producto, carrito, checkout, cuenta)
- `app/(auth)/`: login, registro, recuperar, restablecer
- `app/admin/`: panel; `app/api/`: backend
- `app/api/webhooks/mercadopago/`: crea pedido, descuenta stock, envía email
- `components/{ui,layout,shop,admin}/`: interfaz
- `lib/server/`: stock, conjuntos, email; `lib/validators/`: Zod
- `lib/store/cart.ts`: carrito; `prisma/schema.prisma`: base de datos

## Migración visual (estado)
- **Fases 1–9 completas**: Base, Catálogo, Home, Header/Footer, Producto, Carrito/Checkout/Confirmación, Cuenta + Auth, Admin completo, Limpieza.
- **Limpieza aplicada**: tokens viejos (`brand`, `surgical`, `accent`) y clases viejas (`.btn-primary`, `.btn-secondary`, `.card`, `.card-hover`, `.input`) **eliminados** de `tailwind.config.ts` y `globals.css`.
- **`components/ui/button.tsx`** y **`theme-toggle.tsx`** migrados a `mimo-*`.
- **Todos los archivos** usan `mimo-*` (light + dark).

## Reglas de diseño
- **Marca visible**: MORH Indumentaria (no renombrar a "Mimo Ambos" en UI, metadata ni emails).
- **Tokens**: usar solo `mimo-*` (light + dark). Los tokens viejos ya no existen.
- **Iconos**: `lucide-react`.
- **Imágenes**: los placeholders llevan `TODO` hasta subir a Cloudinary.
- **Server vs Client**: `page.tsx` async = Server Component. Si necesitás interactividad (onChange, onSubmit, useState), extraer a Client Component (`"use client"`). Ejemplos: `SortSelect`, `NewsletterForm`, `ProductDetailsTabs`, `PromotionsClient`, `ReportsPeriodSelector`, `ExportClientsButton`.
- **Anclas**: las secciones con `id` que se linkean desde otra página (ej: `#guia-talles`) deben tener `scroll-mt-24` para que el header sticky no las tape. El `<html>` tiene `scroll-smooth` para animación.

## Ahorro de contexto
- Abre solo los archivos de la tarea; busca por nombre antes de leer carpetas.
- No leas `node_modules/`, `.next/` ni `package-lock.json`.
- No releas lo que ya leíste ni reescribas archivos enteros para cambios chicos.
- Respuestas breves: qué cambiaste y qué falta probar.

## Forma de trabajo
- Cambios pequeños, solo lo pedido. Si hay dudas, pregunta.
- Si el cambio toca pagos, stock, login o el schema, propone un plan y espera aprobación.
- **No tocar la lógica de conjuntos**: `lib/server/bundles.ts`, `app/api/bundles/*` son críticos. Solo se cambian estilos, no la lógica.
- Verifica con `npx tsc --noEmit` y `npm run build`.

## Prohibido sin permiso
- `npm run db:reset`, `db:push`, `db:seed` o SQL directo.
- Ejecutar `seed-morh.ts`, `fix-precios.ts` o `test-order.js`.
- Instalar dependencias, hacer `git push`.
- Leer o modificar `.env`.