// lib/server/email.ts
import { Resend } from "resend";
import { render } from "@react-email/render";
import OrderConfirmationEmail, { OrderItem } from "@/emails/order-confirmation";

const resend = new Resend(process.env.RESEND_API_KEY);

interface SendOrderConfirmationArgs {
  to: string;
  orderNumber: string;
  customerName: string;
  total: number;
  items: OrderItem[];
}

export async function sendOrderConfirmation(args: SendOrderConfirmationArgs) {
  try {
    // Renderizamos el componente React a una cadena de HTML
    const html = await render(
      OrderConfirmationEmail({
        orderNumber: args.orderNumber,
        customerName: args.customerName,
        total: args.total,
        items: args.items,
      })
    );

    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || "onboarding@resend.dev",
      to: [args.to],
      subject: `Pedido #${args.orderNumber} confirmado — MORH Indumentaria`,
      html, // Pasamos 'html' en vez de 'react'
    });

    if (error) {
      console.error("❌ Error devuelto por Resend al enviar email:", error);
      return { success: false, error };
    }

    console.log("✅ Email de confirmación enviado con éxito. ID:", data?.id);
    return { success: true, data };
  } catch (error) {
    console.error("❌ Excepción al intentar enviar el email:", error);
    return { success: false, error };
  }
}