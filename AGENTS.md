# MORH Indumentaria

Tienda online con panel de admin. Next.js (App Router), TypeScript, Tailwind, Prisma + PostgreSQL, NextAuth, Zustand, Zod, Mercado Pago, Resend, Cloudinary.
Responde en español.

## Mapa (puede estar desactualizado: el código manda)
- `app/(shop)/`: tienda (Home, catálogo, producto, carrito, checkout)
- `app/admin/`: panel; `app/api/`: backend
- `app/api/webhooks/mercadopago/`: crea pedido, descuenta stock, envía email
- `components/{ui,layout,shop,admin}/`: interfaz
- `lib/server/`: stock, conjuntos, email; `lib/validators/`: Zod
- `lib/store/cart.ts`: carrito; `prisma/schema.prisma`: base de datos

## Migración visual (estado)
- **Fases 1–5 hechas**: Base (tokens `mimo-*`, fuentes, `globals.css`), Catálogo, Home, Header/Footer, Producto.
- **Fixes aplicados**: `body` con `bg-mimo-background` (crema/dark), filtros del catálogo con recuadro en desktop, "¿Dudas con tu talle?" → `/#guia-talles`, "Ordenar por:" (`SortSelect`), separadores entre secciones, newsletter como Client Component.
- **Pendientes**: Fase 6 (Carrito/Checkout), Fase 7 (Cuenta), Fase 8 (Admin), Fase 9 (Limpieza de tokens viejos `brand`/`surgical`/`accent`).

## Reglas de diseño
- **Marca visible**: MORH Indumentaria (no renombrar a "Mimo Ambos" en UI, metadata ni emails).
- **Tokens nuevos**: usar `mimo-*` en componentes migrados (light + dark).
- **Tokens viejos**: `brand-*`, `surgical-*`, `accent-*` se mantienen en paralelo hasta Fase 9. No borrarlos todavía.
- **Iconos**: `lucide-react` (se reemplazaron los `material-symbols-outlined` de los HTML de diseño).
- **Imágenes**: los placeholders llevan `TODO` hasta subir a Cloudinary.
- **Server vs Client**: `page.tsx` async = Server Component. Si necesitás interactividad (onChange, onSubmit, useState), extraer a Client Component (`"use client"`). Ejemplos: `SortSelect`, `NewsletterForm`, `ProductDetailsTabs`.

## Ahorro de contexto
- Abre solo los archivos de la tarea; busca por nombre antes de leer carpetas.
- No leas `node_modules/`, `.next/` ni `package-lock.json`.
- No releas lo que ya leíste ni reescribas archivos enteros para cambios chicos.
- Respuestas breves: qué cambiaste y qué falta probar.

## Forma de trabajo
- Cambios pequeños, solo lo pedido. Si hay dudas, pregunta.
- Si el cambio toca pagos, stock, login o el schema, propone un plan y espera aprobación.
- **No tocar la lógica de conjuntos**: `lib/server/bundles.ts`, `app/api/bundles/[productId]/route.ts` y `app/api/bundles/calculate/route.ts` son críticos. Solo se cambian estilos, no la lógica.
- Verifica con `npx tsc --noEmit`.

## Prohibido sin permiso
- `npm run db:reset`, `db:push`, `db:seed` o SQL directo.
- Ejecutar `seed-morh.ts`, `fix-precios.ts` o `test-order.js`.
- Instalar dependencias, hacer `git push`.
- Leer o modificar `.env`.