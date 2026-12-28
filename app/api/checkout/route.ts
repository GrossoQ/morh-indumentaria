// app/api/checkout/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { MercadoPagoConfig, Preference } from "mercadopago";
import { authOptions } from "@/lib/auth";
import { ok, bad, handleError } from "@/lib/server/http";

const client = new MercadoPagoConfig({ 
  accessToken: process.env.MP_ACCESS_TOKEN || "" 
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return bad("Debés iniciar sesión para finalizar la compra", 401);
    }

    const body = await req.json();
    const { items, customer, shipping } = body;

    if (!items || items.length === 0) {
      return bad("El carrito está vacío");
    }

    const mpItems = items.map((item: any) => ({
      id: item.id,
      title: item.title,
      quantity: item.quantity,
      unit_price: item.price,
      currency_id: "ARS",
    }));

    // URL base para las redirecciones y webhooks
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const preference = new Preference(client);
    const result = await preference.create({
      body: {
        items: mpItems,
        payer: {
          email: customer.email || session.user.email || "test_user_123@testuser.com",
          name: customer.name || session.user.name || "Test",
        },
        back_urls: {
          success: `${baseUrl}/checkout/exito`,
          failure: `${baseUrl}/checkout/error`,
          pending: `${baseUrl}/checkout/pendiente`,
        },
        // EL SECRETO: Mercado Pago nos avisa a esta URL cuando el pago cambia de estado
        notification_url: `${baseUrl}/api/webhooks/mercadopago`,
        statement_descriptor: "AMBOS MEDICOS",
        // Guardamos los datos del cliente en la preferencia para recuperarlos en el webhook
          metadata: {
          user_id: (session.user as { id?: string }).id || "",
          customer_email: customer.email || session.user.email,
          customer_name: customer.name || session.user.name,
          customer_phone: customer.phone,
          shipping_method: shipping.method,
          shipping_address: shipping.address,
          shipping_city: shipping.city,
          shipping_postalCode: shipping.postalCode,
          // Agregamos los items (en formato string para que no falle la API de MP)
          items_json: JSON.stringify(items), 
        },
      },
    });

    return ok({ 
      init_point: result.init_point,
      preferenceId: result.id 
    });

  } catch (err) {
    return handleError(err);
  }
}