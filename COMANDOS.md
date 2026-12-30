---

## 🚀 Comandos de Git (Para respaldar y versionar)

| Comando | Para qué sirve |
| :--- | :--- |
| `git status` | Te muestra qué archivos modificaste, borraste o agregaste. **Usalo antes de hacer commit.** |
| `git add .` | Prepara **todos** los archivos modificados para el próximo commit. |
| `git commit -m "mensaje"` | Guarda una "foto" de los cambios con un mensaje descriptivo. |
| `git push` | Sube los cambios locales a tu repositorio de GitHub. |
| `git pull` | Trae los cambios de GitHub a tu compu. |
| `git log --oneline` | Muestra la lista de todos los commits que hiciste. |

**El flujo diario es:** `git status` → `git add .` → `git commit -m "..."` → `git push`

---

## 🗄️ Comandos de Prisma (Base de datos)

| Comando | Para qué sirve |
| :--- | :--- |
| `npm run db:push` | Sincroniza el `schema.prisma` con tu base de datos local. |
| `npm run db:generate` | Regenera el cliente de Prisma. |
| `npm run db:seed` | Carga datos de prueba (`prisma/seed.ts`). |
| `npm run db:studio` | Abre Prisma Studio en `http://localhost:5555`. |
| `npm run db:reset` | **⚠️ Peligroso:** Borra todas las tablas y vuelve a correr el seed. |
| `npx tsx seed-morh.ts` | Carga los 120 productos de MORH. |
| `npx prisma db execute --file ./archivo.sql` | Ejecuta un SQL directo. |

---

## 💻 Comandos de Node / Next.js (La app)

| Comando | Para qué sirve |
| :--- | :--- |
| `npm run dev` | Levanta el servidor de desarrollo en `http://localhost:3000`. |
| `npm run build` | Hace el build de producción. |
| `npm run start` | Corre el build de producción en tu compu. |
| `npm install` | Instala las dependencias del `package.json`. |
| `npm install <paquete>` | Instala un paquete nuevo. |
| `npm uninstall <paquete>` | Desinstala un paquete. |
| `npm audit` | Muestra vulnerabilidades en las dependencias. |
| `npx tsc --noEmit` | Chequea los tipos de TypeScript sin compilar. |

---

## 🌐 Comandos de Red (Ngrok para Webhooks)

| Comando | Para qué sirve |
| :--- | :--- |
| `ngrok http 3000` | Expone tu localhost en internet para que Mercado Pago te mande el webhook. |
| `Ctrl + C` | Detiene cualquier proceso en la terminal. |

*(Cada vez que reinicies Ngrok, la URL cambia. Actualizala en `.env` y reiniciá `npm run dev`).*

---

## 🧹 Comandos de limpieza

| Comando | Para qué sirve |
| :--- | :--- |
| `npm run build` (si falla) | Te dice exactamente qué archivo tiene un error. |
| `rm -rf .next` (PowerShell: `Remove-Item -Recurse -Force .next`) | Borra la caché de Next.js. |
| `npm install` | Reinstalar dependencias a veces arregla problemas. |
| `npx tsc --noEmit` | Chequea todos los tipos de TypeScript. |

---

## 🛠️ Comandos específicos del proyecto

| Comando | Para qué sirve |
| :--- | :--- |
| `npx tsx test-email.ts` | Prueba aislada de envío de email con Resend. |
| `npx tsx fix-precios.ts` | Sincroniza el precio de las variantes con el `basePrice`. |
| `npx tsx test-order.js` | Crea un pedido de prueba en la base de datos. |

---

## 🧠 Comandos de VS Code (atajos útiles)

| Atajo | Para qué sirve |
| :--- | :--- |
| `Ctrl + Shift + P` | Abre la paleta de comandos. |
| `Ctrl + ñ` (o `Ctrl + '`) | Abre/cierra la terminal integrada. |
| `Ctrl + Shift + F` | Busca texto en **todo** el proyecto. |
| `Ctrl + P` | Busca un archivo por nombre. |
| `Ctrl + D` | Selecciona la siguiente aparición de la palabra seleccionada. |
| `Alt + Shift + F` | Formatea el archivo automáticamente. |

---

### 📌 El "Top 5" que vas a usar todos los días:
1. **`npm run dev`** → Para levantar la tienda y trabajar.
2. **`npm run db:studio`** → Para ver los datos y verificar pedidos.
3. **`git add . && git commit -m "cambios" && git push`** → Para guardar tu avance en GitHub.
4. **`ngrok http 3000`** → Para que Mercado Pago te avise de los pagos.
5. **`Ctrl + C`** → Para frenar todo cuando terminás.

---