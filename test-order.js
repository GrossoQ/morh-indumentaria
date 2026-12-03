const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function run() {
  // 1. Buscamos una variante real para asociar el pedido (buscando en la relación Product)
  const variant = await p.variant.findFirst({
    where: { product: { garmentType: 'JACKET' } }
  });

  if (!variant) {
    console.log("No hay variantes en la base de datos. Corré el seed primero.");
    return;
  }

  // 2. Creamos el pedido
  const order = await p.order.create({
    data: {
      orderNumber: "AMB-2026-0001",
      guestName: "Juan Pérez",
      guestEmail: "juan@test.com",
      guestPhone: "11 2345-6789",
      total: 7648200,
      subtotal: 7648200,
      status: "PAID",
      paymentMethod: "MERCADO_PAGO",
      paymentStatus: "APPROVED",
      items: {
        create: [
          {
            productName: "Ambo Classic Antifluido — Chaqueta",
            sku: variant.sku,
            size: variant.size,
            color: variant.color,
            garmentType: "JACKET", // <-- Corregido acá
            unitPrice: 7648200,
            quantity: 1,
            subtotal: 7648200,
          }
        ]
      }
    }
  });

  console.log("✅ Pedido de prueba creado con éxito:", order.orderNumber);
  await p.$disconnect();
}

run();