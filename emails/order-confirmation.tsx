import { Html, Head, Preview, Body, Container, Section, Heading, Text, Hr, Row, Column } from "@react-email/components";

export type OrderItem = {
  productName: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number; // Precio en Pesos Argentinos (ARS)
};

export type OrderEmailProps = {
  orderNumber: string;
  customerName: string;
  total: number;
  items: OrderItem[];
};

const formatPrice = (amount: number) => {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(amount);
};

export default function OrderConfirmationEmail({
  orderNumber = "0001",
  customerName = "Cliente",
  total = 0,
  items = [],
}: OrderEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>¡Gracias por tu compra en MORH Indumentaria!</Preview>
      <Body style={{ fontFamily: "Arial, sans-serif", backgroundColor: "#f9fafb", padding: "20px" }}>
        <Container style={{ backgroundColor: "#ffffff", padding: "40px", borderRadius: "8px", maxWidth: "600px", margin: "0 auto" }}>
          <Heading style={{ color: "#1f7a92", margin: "0 0 20px 0" }}>¡Gracias por tu compra, {customerName}!</Heading>
          <Text style={{ color: "#374151", fontSize: "16px", lineHeight: "24px" }}>
            Tu pedido <strong>#{orderNumber}</strong> fue confirmado y ya lo estamos preparando.
          </Text>
          
          <Hr style={{ borderColor: "#e5e7eb", margin: "20px 0" }} />
          
          <Heading as="h2" style={{ color: "#111827", fontSize: "18px" }}>Resumen del pedido</Heading>
          
          {items.map((item, index) => (
            <Section key={index} style={{ marginBottom: "16px" }}>
              <Row>
                <Column>
                  <Text style={{ margin: "0", fontWeight: "bold", color: "#111827" }}>{item.productName}</Text>
                  <Text style={{ margin: "4px 0", color: "#6b7280", fontSize: "14px" }}>
                    Talle: {item.size} | Color: {item.color} | Cantidad: {item.quantity}
                  </Text>
                </Column>
                <Column align="right">
                  <Text style={{ margin: "0", fontWeight: "bold", color: "#111827" }}>
                    {formatPrice(item.unitPrice * item.quantity)}
                  </Text>
                </Column>
              </Row>
            </Section>
          ))}
          
          <Hr style={{ borderColor: "#e5e7eb", margin: "20px 0" }} />
          
          <Row>
            <Column>
              <Text style={{ margin: "0", fontWeight: "bold", fontSize: "18px" }}>Total</Text>
            </Column>
            <Column align="right">
              <Text style={{ margin: "0", fontWeight: "bold", fontSize: "18px", color: "#1f7a92" }}>
                {formatPrice(total)}
              </Text>
            </Column>
          </Row>
          
          <Text style={{ marginTop: "30px", color: "#6b7280", fontSize: "14px" }}>
            Te vamos a avisar cuando tu pedido esté en camino.
          </Text>
          <Text style={{ color: "#6b7280", fontSize: "14px" }}>— Equipo de MORH Indumentaria</Text>
        </Container>
      </Body>
    </Html>
  );
}