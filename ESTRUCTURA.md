---

## 📂 Estructura del Proyecto MORH Indumentaria

> Última actualización: Fases 1–9 completas (migración visual `mimo-*` + limpieza + Admin).
> Nota: los tokens viejos (`brand`, `surgical`, `accent`) y las clases CSS viejas (`.btn-primary`, `.card`, `.input`, `.btn-secondary`, `.card-hover`) fueron **eliminados**.

### 🏠 Raíz (Configuración general)
- **`.env`**: Variables secretas (DB, Mercado Pago, Cloudinary, Resend, NextAuth). *Nunca se sube a GitHub.*
- **`.env.example`**: Plantilla del `.env` con valores falsos.
- **`.gitignore`**: Archivos ignorados por Git.
- **`package.json`**: Dependencias y scripts.
- **`next.config.js`**: Configuración de Next.js (dominios de imágenes externas).
- **`tailwind.config.ts`**: **Solo tokens `mimo-*`** (light + dark), fuentes, radios, spacing, tipografías, sombras y transiciones. **Sin `brand`/`surgical`/`accent`.**
- **`tsconfig.json`**: Reglas de TypeScript (alias `@/`).
- **`seed-morh.ts`**: Script para cargar los 120 productos.
- **`global.d.ts`**: Tipos para archivos `.css`.
- **`AGENTS.md` / `COMANDOS.md` / `ESTRUCTURA.md`**: Documentación.

---

### 📁 `app/` (Rutas y páginas)

- **`layout.tsx`**: Cascarón principal. Carga fuentes, modo oscuro, `ThemeProvider` y `<body className="bg-mimo-background ...">`. El `<html>` tiene `scroll-smooth` (anclas con animación).
- **`globals.css`**: Variables CSS (`--mimo-*`), `body` con `mimo-background`, scrollbar, y utilidades `mimo-btn-primary`, `mimo-btn-secondary`, `mimo-input`, `mimo-card`, `container-page`. **Sin clases viejas.**
- **`not-found.tsx`**: 404 global migrado a `mimo-*`.
- **`robots.ts` / `sitemap.ts`**: SEO.

#### 👥 `(shop)/` (Tienda pública)
- **`layout.tsx`**: Envuelve con `Header`, `Footer`, `CartDrawer`. Skip-to-content con `focus:bg-mimo-primary`.
- **`page.tsx`**: **Home** — Hero pastel, 5 categorías, "Los 8 más elegidos", Beneficios, **Guía de talles** (con `id="guia-talles"` + `scroll-mt-24` + fila `XS`), Opiniones, Newsletter (`NewsletterForm`).
- **`productos/page.tsx`**: **Catálogo** — breadcrumb + contador + `SortSelect`, `Filters`, `ProductCard`, estado vacío.
- **`productos/[slug]/page.tsx`**: **Ficha de producto** — `ProductGallery`, `ProductPurchasePanel`, `ProductDetailsTabs`, relacionados, JSON-LD.
- **`carrito/page.tsx`**: **Carrito** — cards de items, resumen lateral, barra fija mobile. Migrado a `mimo-*`.
- **`checkout/page.tsx`**: **Checkout 3 pasos** — datos → envío → pago, resumen sidebar.
- **`checkout/exito/page.tsx`**: **Confirmación** — 3 estados (approved / pending / failed).
- **`contacto/page.tsx`**, **`devoluciones/page.tsx`**, **`privacidad/page.tsx`**, **`terminos/page.tsx`**, **`arrepentimiento/page.tsx`**: Páginas legales/informativas migradas.
- **`cuenta/`**: perfil (`page.tsx`), pedidos (`pedidos/page.tsx`), direcciones (`direcciones/page.tsx`). Layout con cabecera + `CuentaNav`.
- **`terminos/page.tsx`**: términos y condiciones.

#### 🔐 `admin/` (Panel)
- **`layout.tsx`**: Sidebar + protección de sesión/rol. Pasa badges reales (`lowStock`, `pendingOrders`) al Sidebar.
- **`page.tsx`**: **Dashboard** con 4 KPIs (ventas del mes, pedidos del mes, alertas de stock, pedidos pendientes) + gráfico 7 días + más vendidos + últimos pedidos.
- **`productos/`**: listado con KPIs (total, activos, ocultos, con oferta, valor inventario) + `ProductsTable`. **`nuevo/page.tsx`** y **`[id]/page.tsx`** con `ProductForm` (layout 2 columnas).
- **`stock/`**: `page.tsx` (lista) y `[productId]/page.tsx` (matriz de stock con `XS`/`Único`).
- **`pedidos/`**: listado con KPIs (total, pendientes, pagados, preparando, enviados, entregados) + `OrdersList` con chips de estado. **`[id]/page.tsx`** con detalle y `OrderActions`.
- **`clientes/page.tsx`**: listado con 4 KPIs (total, con compras, sin compras, gasto promedio) + `ClientsList` con filtros como chips + `ExportClientsButton` (CSV).
- **`promociones/page.tsx`**: listado con 3 KPIs (activos, canjes del mes, descuento otorgado) + `PromotionsClient` con menú desplegable (editar / pausar-activar / duplicar / eliminar) y modal de crear/editar.
- **`reportes/page.tsx`**: 4 KPIs (facturación neta, margen bruto — "Próximamente", tasa de recompra, cambios y devoluciones — "Próximamente") + selector de período funcional (30d / trimestre / año) + `ReportsExportButton` (CSV) + ingresos por categoría + medios de pago + envíos por método.
- **`configuracion/page.tsx`**: 4 secciones (datos tienda, envíos, medios de pago, alertas) con inputs readonly. Botón "Guardar cambios" arriba (deshabilitado).
- **`not-found.tsx`**: 404 del admin con `mimo-*`.

#### 🔑 `(auth)/`
- **`layout.tsx`**: Header mínimo (logo MORH + "Volver a la tienda") + centrado.
- **`login/page.tsx`**: `signIn("credentials")` + callbackUrl + Google (deshabilitado).
- **`registro/page.tsx`**: sin especialidad ni checkbox de cupón. Google (deshabilitado).
- **`recuperar-contrasena/page.tsx`**: formulario + banner inline de éxito.
- **`restablecer-contrasena/page.tsx`**: con token + validaciones.

#### 🌐 `api/` (Backend)
- **`auth/[...nextauth]/route.ts`**: NextAuth.
- **`auth/registro/route.ts`**, **`auth/recuperar/route.ts`**, **`auth/restablecer/route.ts`**: Auth.
- **`admin/products/route.ts`** + **`[id]/sale/route.ts`**: CRUD de productos y toggle de oferta.
- **`admin/stock/route.ts`**: ajuste de stock.
- **`admin/coupons/route.ts`** (GET/POST/DELETE) + **`admin/coupons/[id]/route.ts`** (PATCH: editar/pausar/duplicar).
- **`admin/orders/[id]/status/route.ts`**: PATCH para cambiar estado del pedido.
- **`admin/upload/route.ts`**: subida a Cloudinary.
- **`bundles/[productId]/route.ts`** + **`bundles/calculate/route.ts`**: conjuntos.
- **`checkout/route.ts`**: preferencia Mercado Pago.
- **`webhooks/mercadopago/route.ts`**: crea pedido, descuenta stock, envía email.
- **`stock/*`**: reserve, release, availability, movements, cleanup. *(A estas rutas se les puede agregar `export const dynamic = "force-dynamic"` para silenciar los warnings del build, pero funcionan igual).*
- **`cuenta/perfil/route.ts`**, **`cuenta/direcciones/route.ts`**: cuenta.
- **`arrepentimiento/route.ts`**: formulario de arrepentimiento.

---

### 📁 `components/`

#### 🎨 `ui/`
- **`button.tsx`**: Migrado a `mimo-*` (pill, focus-visible, dark mode). **Sin dependencias de tokens viejos.**
- **`theme-toggle.tsx`**: `<button>` propio con `mimo-*` (ya no depende de `button.tsx`).

#### 🏗️ `layout/`
- **`header.tsx`**: Barra de envíos fuera del sticky (se va al scrollear) + header sticky con logo MORH, nav (Femenino, Masculino, Estampados, Lisos, Ofertas), buscador, theme toggle, cuenta, carrito con badge real, menú mobile con fondo blanco.
- **`header-search.tsx`**: Buscador con `mimo-*`.
- **`footer.tsx`**: 4 columnas + barra inferior + botones flotantes.

#### 🛍️ `shop/`
- **`product-card.tsx`**: Tarjeta con `mimo-*`.
- **`product-gallery.tsx`**: Miniaturas (columna desktop / grid 4 cols mobile), imagen `aspect-[4/5]`, badge "Estampado original", zoom + lightbox.
- **`product-purchase-panel.tsx`**: Panel de compra con lógica de conjuntos intacta + guía de talles desplegable + atributos clave.
- **`product-details-tabs.tsx`**: Tabs desktop / acordeón mobile.
- **`filters.tsx`**: Mobile con chips horizontales (color/talle) + tip de talles. Desktop con panel y recuadro. Link "¿Dudas con tu talle?" → `/#guia-talles`.
- **`sort-select.tsx`**: `<select>` de orden (relevancia, precio-asc, precio-desc, novedades, ofertas).
- **`newsletter-form.tsx`**: Client Component con `onSubmit` + `preventDefault`.
- **`cart-drawer.tsx`**: Panel lateral del carrito (slide-over).
- **`arrepentimiento-form.tsx`**: Formulario con `mimo-*` (sin `Button` viejo).
- **`profile-editor.tsx`**: Editor de perfil con `mimo-*`.
- **`cuenta-nav.tsx`**: Sidebar/chips de cuenta.

#### ⚙️ `admin/`
- **`sidebar.tsx`**: Sidebar desktop colapsable + drawer mobile + badges reales.
- **`products-table.tsx`**: Tabla con filtros, sort, selección múltiple, borrado, oferta inline.
- **`product-form.tsx`**: Formulario 2 columnas (datos+variantes izq / precio+imagen der).
- **`stock-list.tsx`**: Lista de productos con stock por sexo.
- **`stock-matrix.tsx`**: Grilla talle × color editable (con `XS` y `Único`).
- **`orders-list.tsx`**: Lista con chips de estado + sort + búsqueda.
- **`order-actions.tsx`**: Botones de cambio de estado (Preparando / Enviado / Entregado / Cancelar).
- **`clients-list.tsx`**: Lista con chips de segmento + avatar con iniciales + última compra.
- **`promotions-client.tsx`**: Tabla/cards de cupones + menú desplegable (editar/pausar/duplicar/eliminar) + modal crear/editar.
- **`reports-period-selector.tsx`**: Selector de período (funcional).
- **`reports-export-button.tsx`**: Exporta CSV con datos del reporte.
- **`export-clients-button.tsx`**: Exporta CSV de clientes.

#### 🎭 `providers/`
- **`providers.tsx`**, **`theme-provider.tsx`**.

---

### 📁 `lib/`
- **`prisma.ts`**, **`auth.ts`**, **`utils.ts`**.

#### 🛡️ `server/`
- **`stock.ts`**, **`bundles.ts`**, **`email.ts`**, **`http.ts`**.

#### 🏪 `store/`
- **`cart.ts`**: Zustand + localStorage.

#### 📝 `validators/`
- **`bundle.ts`**, **`stock.ts`**.

---

### 📁 `emails/`
- **`order-confirmation.tsx`**.

### 📁 `prisma/`
- **`schema.prisma`**, **`seed.ts`**.

### 📁 `public/`
- **`logo-morh.jpg`**, **`placeholder.svg`**.

---

### 🎨 Sistema de diseño (migración visual completada)

- **Tokens nuevos**: `mimo-*` en `tailwind.config.ts` (light + dark).
- **Fondo global**: `bg-mimo-background` (`#FDF9F3` light / `#141310` dark) en `<body>`.
- **Fuentes**: Fredoka (display/headline/title/label), Varela Round (body), Source Code Pro (mono).
- **Clases utilitarias**: `mimo-btn-primary`, `mimo-btn-secondary`, `mimo-input`, `mimo-card`.
- **Iconos**: `lucide-react`.
- **Tokens viejos** (`brand`, `surgical`, `accent`): **eliminados**.
- **Clases viejas** (`.btn-primary`, `.btn-secondary`, `.card`, `.card-hover`, `.input`): **eliminadas**.

---

### 🧠 Resumen mental
1. Cliente entra → `app/(shop)/...`
2. Datos → `lib/server/...` vía Prisma
3. UI → `components/shop/...` (tokens `mimo-*`)
4. Pago → `app/api/checkout/` (Mercado Pago)
5. MP avisa → `app/api/webhooks/mercadopago/`
6. Admin → `app/admin/...`

---

### ⏳ Pendientes (opcionales)
- **Cloudinary**: reemplazar placeholders (`TODO`) en Home, Categorías, Productos por imágenes reales.
- **Google OAuth**: implementar provider + cambiar botones deshabilitados en Login/Registro.
- **`PATCH /api/admin/settings`** + edición en `/admin/configuracion`.
- **Reviews**: agregar modelo si se quieren reviews reales (hoy están hardcodeadas o eliminadas).
- **Tracking de envíos**: agregar campos `trackingCode`, `shippedAt`, `deliveredAt` (parcial) + timeline en `/checkout/exito` y `/cuenta/pedidos`.
- **Margen bruto / Cambios y devoluciones** en Reportes: requieren campos de costo y devoluciones en Prisma.
- **`startsAt` en Coupon**: para cupones programados (el HTML los muestra).
- **Modelo de "Favoritos"** en Prisma (el HTML de cuenta lo muestra).
- **Warnings del build** en `/api/stock/*`: agregar `export const dynamic = "force-dynamic"` (opcional, cosmético).
- **Newsletter**: conectar a Resend o tabla de Prisma.

---