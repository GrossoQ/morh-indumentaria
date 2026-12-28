# MORH Indumentaria

Tienda online con panel de admin. Next.js (App Router), TypeScript, Tailwind, Prisma + PostgreSQL, NextAuth, Zustand, Zod, Mercado Pago, Resend, Cloudinary.
Responde en español.

## Mapa (puede estar desactualizado: el código manda)
- `app/(shop)/`: tienda (catálogo, producto, carrito, checkout)
- `app/admin/`: panel; `app/api/`: backend
- `app/api/webhooks/mercadopago/`: crea pedido, descuenta stock, envía email
- `components/{ui,layout,shop,admin}/`: interfaz
- `lib/server/`: stock, conjuntos, email; `lib/validators/`: Zod
- `lib/store/cart.ts`: carrito; `prisma/schema.prisma`: base de datos

## Ahorro de contexto
- Abre solo los archivos de la tarea; busca por nombre antes de leer carpetas.
- No leas `node_modules/`, `.next/` ni `package-lock.json`.
- No releas lo que ya leíste ni reescribas archivos enteros para cambios chicos.
- Respuestas breves: qué cambiaste y qué falta probar.

## Forma de trabajo
- Cambios pequeños, solo lo pedido. Si hay dudas, pregunta.
- Si el cambio toca pagos, stock, login o el schema, propone un plan y espera aprobación.
- Verifica con `npx tsc --noEmit`.

## Prohibido sin permiso
- `npm run db:reset`, `db:push`, `db:seed` o SQL directo.
- Ejecutar `seed-morh.ts`, `fix-precios.ts` o `test-order.js`.
- Instalar dependencias, hacer `git push`.
- Leer o modificar `.env`.
