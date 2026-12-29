---

## 📂 Estructura del Proyecto MORH Indumentaria

> Última actualización: migración visual Fases 1–5 + fixes de Home, Header/Footer, Producto, Catálogo y fondo.

### 🏠 Raíz (Configuración general)
- **`.env`**: Variables secretas (contraseñas de DB, tokens de Mercado Pago, API keys). *Nunca se sube a GitHub.*
- **`.env.example`**: Plantilla del `.env` (con valores falsos) para cuando alguien clone el proyecto.
- **`.gitignore`**: Lista de archivos que Git debe ignorar (node_modules, .env, .next).
- **`package.json`**: Lista de dependencias y atajos (scripts) para ejecutar comandos.
- **`next.config.js`**: Configuración de Next.js (permite imágenes de dominios externos como Cloudinary).
- **`tailwind.config.ts`**: Paleta de colores de MORH + tokens nuevos `mimo-*` (light/dark), tipografías, radios, spacing, font sizes y transiciones.
- **`tsconfig.json`**: Reglas de TypeScript (el alias `@/` para importar fácil).
- **`seed-morh.ts`**: Script para cargar los 120 productos de MORH en la base de datos.
- **`global.d.ts`**: Archivo para que TypeScript entienda los archivos `.css`.
- **`AGENTS.md` / `COMANDOS.md` / `ESTRUCTURA.md`**: Documentación del proyecto.

---

### 📁 `app/` (Las rutas y páginas)
*Acá vive cada pantalla de la web.*

- **`layout.tsx`** (raíz): El "cascarón" principal. Carga fuentes, modo oscuro, ThemeProvider y el `<body>` con `bg-mimo-background` (crema `#FDF9F3` / dark `#141310`).
- **`globals.css`**: Estilos globales. Variables CSS (`:root` / `.dark`), clases viejas (`.btn-primary`, `.card`, `.input`) y clases nuevas (`mimo-btn-primary`, `mimo-btn-secondary`, `mimo-input`, `mimo-card`).
- **`not-found.tsx`**: Página de error 404 para la tienda.
- **`robots.ts` / `sitemap.ts`**: SEO.

#### 👥 `(shop)/` (Tienda pública)
*Todo lo que ve el cliente. El `(shop)` es un "grupo" que comparte el Header y el Footer.*
- **`page.tsx`**: **Home** — Hero pastel, 5 categorías (Femenino, Masculino, Estampados, Lisos, Ofertas), "Los 8 más elegidos" (Prisma), Beneficios, Guía de talles, Opiniones, Newsletter (`NewsletterForm`).
- **`productos/page.tsx`**: **Catálogo** — breadcrumb + contador + `SortSelect`, filtros (`Filters`): mobile con chips horizontales / desktop con panel y recuadro, grilla de `ProductCard`, estado vacío.
- **`productos/[slug]/page.tsx`**: **Ficha de producto** — breadcrumb desktop / "Volver" mobile, `ProductGallery` (7 cols) + `ProductPurchasePanel` (5 cols), `ProductDetailsTabs` (tabs desktop / acordeón mobile), relacionados (`ProductCard`), JSON-LD.
- **`carrito/page.tsx`**: Página del carrito completo.
- **`checkout/page.tsx`**: Formulario de compra en 3 pasos (Datos → Envío → Pago).
- **`checkout/exito/page.tsx`**: Página de "¡Pago Exitoso!" al volver de Mercado Pago.
- **`arrepentimiento/`, `contacto/`, `devoluciones/`, `privacidad/`**: Páginas legales/informativas.
- **`cuenta/`**: Perfil, pedidos, direcciones.
- **`layout.tsx`**: Envuelve las páginas con Header, Footer y CartDrawer.

#### 🔐 `admin/` (Panel de administración)
*Todo lo que ves logueado como admin en `/admin`.*
- **`page.tsx`**: Dashboard con métricas (ventas, pedidos, stock bajo).
- **`productos/`**: Listado, creación y edición de productos.
- **`stock/`**: Listado de productos y matriz de stock (talle × color).
- **`pedidos/`**: Listado y detalle de pedidos.
- **`clientes/`**: Listado de clientes.
- **`promociones/`**: Gestión de cupones de descuento.
- **`reportes/`**: Reportes de ventas y productos más vendidos.
- **`configuracion/`**: Datos del negocio (descuentos, envíos).
- **`layout.tsx`**: Sidebar + protección (si no estás logueado, te manda a `/login`).
- **`not-found.tsx`**: Página 404 personalizada del admin (botón para volver al Dashboard).

#### 🔑 `(auth)/`
- **`login/page.tsx`**, **`registro/page.tsx`**, **`recuperar-contrasena/page.tsx`**, **`restablecer-contrasena/page.tsx`**.

#### 🌐 `api/` (El "Backend")
*Rutas que reciben datos del frontend y devuelven JSON.*
- **`auth/[...nextauth]/`**: Login y sesión (NextAuth).
- **`admin/`**: APIs protegidas para el admin.
  - **`products/`**: Crear, editar y borrar productos.
  - **`stock/`**: Actualizar stock manualmente (con motivos).
  - **`coupons/`**: Crear y borrar cupones.
  - **`upload/`**: Subir imágenes a Cloudinary.
- **`bundles/`**:
  - **`[productId]/`**: Devuelve los conjuntos disponibles de un producto.
  - **`calculate/`**: Calcula el precio con descuento de un conjunto.
- **`cart/`**: (Opcional) Guardar carrito en DB (no se usa, usamos Zustand).
- **`checkout/`**: Crea la preferencia de pago en Mercado Pago.
- **`webhooks/mercadopago/`**: **El más importante.** Recibe el aviso de pago, crea el pedido, descuenta stock y envía el email.
- **`stock/`**: Endpoints para reservar, liberar y consultar stock (los usamos en los tests).
- **`cuenta/`**: Pedidos y perfil del usuario.
- **`orders/confirm/`**: Endpoint auxiliar para la página de éxito.

---

### 📁 `components/` (Los "bloques" de la web)
*Pedazos de interfaz reutilizables.*

#### 🎨 `ui/` (Base)
- **`button.tsx`**: El botón genérico con sus variantes (primary, outline, ghost).
- **`theme-toggle.tsx`**: El botón sol/luna para cambiar de tema.

#### 🏗️ `layout/`
- **`header.tsx`**: Barra superior de envíos/cuotas + logo MORH (`/logo-morh.jpg`) + nav (Femenino, Masculino, Estampados, Lisos, Ofertas) + buscador pill + theme toggle + cuenta + carrito con badge real + menú hamburguesa mobile + chips mobile.
- **`header-search.tsx`**: El buscador del header (input + lógica de búsqueda; estilos `mimo-*`).
- **`footer.tsx`**: 4 columnas (Marca + WhatsApp, Redes, Medios de pago, Envíos) + barra inferior + botones flotantes (Instagram/WhatsApp).

#### 🛍️ `shop/` (Tienda)
- **`product-card.tsx`**: La tarjeta de producto (`mimo-*`).
- **`product-gallery.tsx`**: Galería con miniaturas (columna en desktop / grid 4 cols en mobile), imagen principal `aspect-[4/5]`, badge "Estampado original" (lila), zoom + lightbox.
- **`product-purchase-panel.tsx`**: **El corazón de la página de producto.** Lógica de conjuntos intacta (modos `JACKET_PANTS` / `FULL_SET` / `SINGLE`, cálculo vía `/api/bundles/calculate`), selector de contextura/color/talle, guía de talles desplegable, precio + transferencia + cuotas, atributos clave y botón pill. Incluye barra fija inferior en mobile.
- **`product-details-tabs.tsx`**: **NUEVO** — tabs en desktop y acordeón en mobile (Descripción y tela / Cuidados de lavado / Envíos y cambios).
- **`filters.tsx`**: Mobile = chips horizontales (color/talle) + "Limpiar" + tip de talles. Desktop = panel con recuadro, filtros activos, separadores `border-t` y tip de talles. Link "¿Dudas con tu talle?" → `/#guia-talles`.
- **`sort-select.tsx`**: **NUEVO** — Client Component con `<select>` de orden (relevancia, precio-asc, precio-desc, novedades, ofertas).
- **`newsletter-form.tsx`**: **NUEVO** — Client Component con `onSubmit` + `preventDefault` (TODO: conectar a API/Resend).
- **`cart-drawer.tsx`**: El panel lateral que se abre al agregar algo al carrito (estilos viejos por ahora — Fase 6).
- **`arrepentimiento-form.tsx`**, **`login-button.tsx`**.

#### ⚙️ `admin/` (Panel)
- **`sidebar.tsx`**: Menú lateral del admin.
- **`products-table.tsx`**: Tabla con buscador, filtros y checkboxes para borrar productos.
- **`product-form.tsx`**: Formulario para crear/editar productos.
- **`stock-matrix.tsx`**: La grilla de stock (talle × color) editable.
- **`clients-list.tsx`**, **`orders-list.tsx`**, **`order-actions.tsx`**, **`stock-list.tsx`**.

#### 🎭 `providers/`
- **`theme-provider.tsx`**: El que le dice a Next.js que use `next-themes` para el modo oscuro.
- **`providers.tsx`**: Agrupa providers (theme, session, etc.).

---

### 📁 `lib/` (La lógica del "cerebro")
*Funciones y configuraciones que corren en el servidor o en el cliente.*

- **`prisma.ts`**: El cliente de Prisma (singleton para no abrir mil conexiones).
- **`auth.ts`**: Configuración de NextAuth (login, roles, protección).
- **`utils.ts`**: Funciones útiles (`cn` para clases, `formatPrice` para moneda, `formatInstallments`, `formatDate`).

#### 🛡️ `server/` (Lógica de servidor)
- **`stock.ts`**: Reservar, liberar y descontar stock (con transacciones).
- **`bundles.ts`**: Calcular precios y disponibilidad de conjuntos.
- **`email.ts`**: Enviar emails con Resend.
- **`http.ts`**: Helpers para responder desde las APIs (`ok`, `bad`, `handleError`).

#### 🏪 `store/`
- **`cart.ts`**: El estado global del carrito (Zustand + localStorage).

#### 📝 `validators/`
- **`stock.ts`**: Reglas de validación (Zod) para reservas.
- **`bundle.ts`**: Reglas de validación (Zod) para conjuntos.

---

### 📁 `emails/`
- **`order-confirmation.tsx`**: Plantilla del email de confirmación de compra (React Email).

---

### 📁 `prisma/`
- **`schema.prisma`**: El modelo de la base de datos (19 tablas con sus relaciones).
- **`seed.ts`**: Script para cargar datos de prueba iniciales (6 modelos de ambos).

---

### 📁 `public/`
- **`logo-morh.jpg`**: Logo de MORH Indumentaria.
- **`placeholder.svg`**: Placeholder para imágenes faltantes.
- **Imágenes estáticas** (logo, iconos, etc.). Podés agregar la foto de portada de la Home acá.

---

### 📄 Otros archivos importantes
- **`middleware.ts`** (si lo agregás): Para proteger rutas antes de que carguen.
- **`README.md`**: Instrucciones de instalación para futuros desarrolladores.

---

### 🎨 Sistema de diseño (migración visual)
- **Tokens nuevos**: `mimo-*` en `tailwind.config.ts` (light + dark).
- **Fondo global**: `bg-mimo-background` (`#FDF9F3` light / `#141310` dark) en `<body>`.
- **Fuentes**: Fredoka (display/headline/title/label), Varela Round (body), Source Code Pro (mono).
- **Clases utilitarias nuevas**: `mimo-btn-primary`, `mimo-btn-secondary`, `mimo-input`, `mimo-card`.
- **Iconos**: `lucide-react` (se reemplazaron los `material-symbols-outlined` de los HTML).
- **Tokens viejos** (`brand`, `surgical`, `accent`): se mantienen hasta Fase 9.

---

### 🧠 Resumen mental (por dónde va cada cosa)
1. **El cliente entra a una página** → `app/(shop)/...`
2. **Pide datos** → `lib/server/...` (a través de Prisma)
3. **Ve un componente** → `components/shop/...`
4. **Paga** → `app/api/checkout/` (Mercado Pago)
5. **Mercado Pago avisa** → `app/api/webhooks/mercadopago/` (crea pedido + email)
6. **Vos lo ves** → `app/admin/...`

---

### ⏳ Pendientes de migración
- **Fase 6**: Carrito + Checkout + Confirmación.
- **Fase 7**: Cuenta (`/cuenta`, `/login`, `/registro`).
- **Fase 8**: Admin (layout, sidebar, dashboard, productos, stock, pedidos, clientes, promociones, reportes, configuración).
- **Fase 9**: Limpieza (borrar tokens viejos `brand`/`surgical`/`accent` y clases CSS viejas).
- **Imágenes reales** de Cloudinary (hero, categorías, productos) — hoy hay placeholders con `TODO`.
- **Reviews**: eliminadas de la ficha de producto por ahora.
- **Newsletter**: falta conectar API/Resend.
- **Links reales**: TikTok/Facebook (footer), WhatsApp real (footer + flotante).

---