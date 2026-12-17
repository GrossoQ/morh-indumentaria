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
// Agregar al final de lib/server/email.ts:

export async function sendArrepentimientoEmail(args: {
  to: string;
  orderNumber: string;
  customerName: string;
}) {
  try {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #1f7a92;">Solicitud de arrepentimiento recibida</h1>
        <p>Hola ${args.customerName},</p>
        <p>Recibimos tu solicitud de arrepentimiento para el pedido <strong>${args.orderNumber}</strong>.</p>
        <p>En breve nos pondremos en contacto para coordinar la devolución del producto.</p>
        <p>Gracias,<br>Equipo de MORH Indumentaria</p>
      </div>
    `;

    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || "onboarding@resend.dev",
      to: [args.to],
      subject: `Solicitud de arrepentimiento — Pedido ${args.orderNumber}`,
      html,
    });

    if (error) {
      console.error("Error enviando email de arrepentimiento:", error);
      return { success: false, error };
    }
    return { success: true, data };
  } catch (error) {
    console.error("Excepción enviando email de arrepentimiento:", error);
    return { success: false, error };
  }
}