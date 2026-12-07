
---

## 🚀 Comandos de Git (Para respaldar y versionar)
Estos son los que vas a usar para guardar cambios en GitHub.

| Comando | Para qué sirve |
| :--- | :--- |
| `git status` | Te muestra qué archivos modificaste, borraste o agregaste. **Usalo antes de hacer commit.** |
| `git add .` | Prepara **todos** los archivos modificados para el próximo commit. |
| `git commit -m "mensaje"` | Guarda una "foto" de los cambios con un mensaje descriptivo (ej: `"Arreglé el modo oscuro"`). |
| `git push` | Sube los cambios locales a tu repositorio de GitHub. |
| `git pull` | Trae los cambios de GitHub a tu compu (útil si trabajás en dos compus). |
| `git log --oneline` | Muestra la lista de todos los commits que hiciste (el historial). |

**El flujo diario es:** `git status` → `git add .` → `git commit -m "..."` → `git push`

---

## 🗄️ Comandos de Prisma (Base de datos)
Estos son los que usás para manejar la base de datos PostgreSQL.

| Comando | Para qué sirve |
| :--- | :--- |
| `npm run db:push` | Sincroniza el `schema.prisma` con tu base de datos local (sin borrar datos). Útil cuando agregás un modelo nuevo. |
| `npm run db:generate` | Regenera el cliente de Prisma (te da los tipos de TypeScript). Se usa después de cambiar el schema. |
| `npm run db:seed` | Ejecuta el archivo `prisma/seed.ts` para cargar datos de prueba (los 6 modelos de ambos). |
| `npm run db:studio` | Abre Prisma Studio (la interfaz visual) en `http://localhost:5555` para ver y editar los datos. |
| `npm run db:reset` | **⚠️ Peligroso:** Borra todas las tablas y vuelve a correr el seed desde cero (te pide confirmación). |
| `npx tsx seed-morh.ts` | Carga los 120 productos de MORH (el archivo que creamos aparte). |
| `npx prisma db execute --file ./archivo.sql` | Ejecuta un SQL directo (si alguna vez lo necesitás). |

---

## 💻 Comandos de Node / Next.js (La app)
| Comando | Para qué sirve |
| :--- | :--- |
| `npm run dev` | Levanta el servidor de desarrollo en `http://localhost:3000`. |
| `npm run build` | Hace el build de producción (lo hace Vercel automáticamente). |
| `npm run start` | Corre el build de producción en tu compu (para probar cómo va a andar en Vercel). |
| `npm install` | Instala todas las dependencias del `package.json`. |
| `npm install <paquete>` | Instala un paquete nuevo (ej: `npm install axios`). |
| `npm uninstall <paquete>` | Desinstala un paquete. |
| `npm audit` | Te muestra vulnerabilidades en las dependencias. |

---

## 🌐 Comandos de Red (Ngrok para Webhooks)
| Comando | Para qué sirve |
| :--- | :--- |
| `ngrok http 3000` | Expone tu localhost en internet (para que Mercado Pago te mande el webhook). |
| `Ctrl + C` | Detiene cualquier proceso en la terminal (Ngrok, Next.js, Prisma Studio, etc). |

*(Ojo: cada vez que reinicies Ngrok, la URL cambia. Acordate de actualizarla en el `.env` y reiniciar `npm run dev`).*

---

## 🧹 Comandos de limpieza (por si algo se rompe)
| Comando | Para qué sirve |
| :--- | :--- |
| `npm run build` (si falla) | Te dice exactamente qué archivo tiene un error de TypeScript o de importación. |
| `rm -rf .next` (en PowerShell: `Remove-Item -Recurse -Force .next`) | Borra la caché de Next.js (soluciona errores raros de compilación). |
| `npm install` | Si algo se rompió, reinstalar dependencias a veces lo arregla. |
| `npx tsc --noEmit` | Chequea todos los tipos de TypeScript sin compilar (te muestra errores en rojo). |

---

## 🛠️ Comandos específicos del proyecto
| Comando | Para qué sirve |
| :--- | :--- |
| `npx tsx test-email.ts` | Prueba aislada de envío de email con Resend (si tenés el archivo). |
| `npx tsx fix-precios.ts` | Sincroniza el precio de las variantes con el `basePrice` (si tenés el archivo). |
| `npx tsx test-order.js` | Crea un pedido de prueba en la base de datos (para probar el admin). |

---

## 🧠 Comandos de VS Code (atajos útiles)
| Atajo | Para qué sirve |
| :--- | :--- |
| `Ctrl + Shift + P` | Abre la paleta de comandos (ej: "TypeScript: Restart TS Server"). |
| `Ctrl + ñ` (o `Ctrl + '`) | Abre/cierra la terminal integrada. |
| `Ctrl + Shift + F` | Busca texto en **todo** el proyecto. |
| `Ctrl + P` | Busca un archivo por nombre. |
| `Ctrl + D` | Selecciona la siguiente aparición de la palabra seleccionada (para cambiar varias cosas a la vez). |
| `Alt + Shift + F` | Formatea el archivo automáticamente (ordena el código). |

---

### 📌 El "Top 5" que vas a usar todos los días:
1. **`npm run dev`** → Para levantar la tienda y trabajar.
2. **`npm run db:studio`** → Para ver los datos y verificar pedidos.
3. **`git add . && git commit -m "cambios" && git push`** → Para guardar tu avance en GitHub.
4. **`ngrok http 3000`** → Para que Mercado Pago te avise de los pagos.
5. **`Ctrl + C`** → Para frenar todo cuando terminás.

---