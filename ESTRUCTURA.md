
---

## 📂 Estructura del Proyecto MORH Indumentaria

### 🏠 Raíz (Configuración general)
- **`.env`**: Variables secretas (contraseñas de DB, tokens de Mercado Pago, API keys). *Nunca se sube a GitHub.*
- **`.env.example`**: Plantilla del `.env` (con valores falsos) para cuando alguien clone el proyecto.
- **`.gitignore`**: Lista de archivos que Git debe ignorar (node_modules, .env, .next).
- **`package.json`**: Lista de dependencias y atajos (scripts) para ejecutar comandos.
- **`next.config.js`**: Configuración de Next.js (permite imágenes de dominios externos como Cloudinary).
- **`tailwind.config.ts`**: Paleta de colores de MORH, tipografías y animaciones.
- **`tsconfig.json`**: Reglas de TypeScript (el alias `@/` para importar fácil).
- **`seed-morh.ts`**: Script para cargar los 120 productos de MORH en la base de datos.
- **`global.d.ts`**: Archivo para que TypeScript entienda los archivos `.css`.

---

### 📁 `app/` (Las rutas y páginas)
*Acá vive cada pantalla de la web.*

- **`layout.tsx`** (raíz): El "cascarón" principal. Carga las fuentes, el modo oscuro y el ThemeProvider.
- **`globals.css`**: Estilos globales (clases `.btn-primary`, `.card`, `.input`, colores del modo oscuro).
- **`not-found.tsx`**: Página de error 404 para la tienda.

#### 👥 `(shop)/` (Tienda pública)
*Todo lo que ve el cliente. El `(shop)` es un "grupo" que comparte el Header y el Footer.*
- **`page.tsx`**: La Home (banner, categorías, productos destacados).
- **`productos/page.tsx`**: Catálogo con filtros laterales (tipo, género, talle, tela).
- **`productos/[slug]/page.tsx`**: Detalle de un producto (galería con zoom, selector de conjunto).
- **`carrito/page.tsx`**: Página del carrito completo.
- **`checkout/page.tsx`**: Formulario de compra en 3 pasos (Datos → Envío → Pago).
- **`checkout/exito/page.tsx`**: Página de "¡Pago Exitoso!" al volver de Mercado Pago.
- **`layout.tsx`**: Envuelve las páginas con Header, Footer, CartDrawer y botones flotantes.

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

#### 🔑 `login/page.tsx`
Pantalla de login para admins y clientes.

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
- **`orders/confirm/`**: Endpoint auxiliar para la página de éxito.

---

### 📁 `components/` (Los "bloques" de la web)
*Pedazos de interfaz reutilizables.*

#### 🎨 `ui/` (Base)
- **`button.tsx`**: El botón genérico con sus variantes (primary, outline, ghost).
- **`theme-toggle.tsx`**: El botón sol/luna para cambiar de tema.

#### 🏗️ `layout/`
- **`header.tsx`**: La barra superior (logo, buscador, carrito, cuenta).
- **`header-search.tsx`**: El buscador del header (solo la parte del input).
- **`footer.tsx`**: El pie de página con links, newsletter y botones de Instagram/WhatsApp.

#### 🛍️ `shop/` (Tienda)
- **`product-card.tsx`**: La tarjeta de producto (con precio, cuotas, badge "Nuevo").
- **`filters.tsx`**: La barra lateral de filtros del catálogo.
- **`product-gallery.tsx`**: Galería de imágenes con zoom y miniaturas.
- **`product-purchase-panel.tsx`**: **El corazón de la página de producto.** Selector de conjunto, talles, colores y precio dinámico.
- **`cart-drawer.tsx`**: El panel lateral que se abre al agregar algo al carrito.

#### ⚙️ `admin/` (Panel)
- **`sidebar.tsx`**: Menú lateral del admin.
- **`products-table.tsx`**: Tabla con buscador, filtros y checkboxes para borrar productos.
- **`product-form.tsx`**: Formulario para crear/editar productos.
- **`stock-matrix.tsx`**: La grilla de stock (talle × color) editable.

#### 🎭 `providers/`
- **`theme-provider.tsx`**: El que le dice a Next.js que use `next-themes` para el modo oscuro.

---

### 📁 `lib/` (La lógica del "cerebro")
*Funciones y configuraciones que corren en el servidor o en el cliente.*

- **`prisma.ts`**: El cliente de Prisma (singleton para no abrir mil conexiones).
- **`auth.ts`**: Configuración de NextAuth (login, roles, protección).
- **`utils.ts`**: Funciones útiles (`cn` para clases, `formatPrice` para moneda, `formatDate`).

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
- **Imágenes estáticas** (logo, iconos, etc.). Podés agregar la foto de portada de la Home acá.

---

### 📄 Otros archivos importantes
- **`middleware.ts`** (si lo agregás): Para proteger rutas antes de que carguen.
- **`README.md`**: Instrucciones de instalación para futuros desarrolladores.

---

### 🧠 Resumen mental (por dónde va cada cosa)
1. **El cliente entra a una página** → `app/(shop)/...`
2. **Pide datos** → `lib/server/...` (a través de Prisma)
3. **Ve un componente** → `components/shop/...`
4. **Paga** → `app/api/checkout/` (Mercado Pago)
5. **Mercado Pago avisa** → `app/api/webhooks/mercadopago/` (crea pedido + email)
6. **Vos lo ves** → `app/admin/...`

---