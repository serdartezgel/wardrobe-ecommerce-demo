import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

type OrderConfirmEmailItem = {
  name: string;
  variantLabel: string;
  quantity: number;
  price: string;
  lineTotal: string;
};

type OrderConfirmEmailProps = {
  storeName: string;
  customerName: string;
  orderId: string;
  orderDate: string;
  items: OrderConfirmEmailItem[];
  subtotal: string;
  shipping: string;
  tax: string;
  total: string;
  shippingMethod: string;
  shippingAddress: string[];
};

export function OrderConfirmEmail({
  storeName,
  customerName,
  orderId,
  orderDate,
  items,
  subtotal,
  shipping,
  tax,
  total,
  shippingMethod,
  shippingAddress,
}: OrderConfirmEmailProps) {
  return (
    <Html lang="en" dir="ltr">
      <Head>
        <title>Your {storeName} order #{orderId} is confirmed</title>
      </Head>
      <Preview>
        Your {storeName} order #{orderId} is confirmed. Total: {total}.
      </Preview>
      <Body>
        <Container lang="en" dir="ltr">
          <Heading>Order confirmed</Heading>
          <Text>
            Hi {customerName}, thanks for your order. We have confirmed order #
            {orderId} from {orderDate}.
          </Text>
          <Text>
            Shipping method: {shippingMethod}. We will send another update when
            your order ships.
          </Text>
          <Hr />
          <Heading as="h2">Items</Heading>
          {items.map((item) => (
            <Section key={`${item.name}-${item.variantLabel}`}>
              <Text>
                {item.name} ({item.variantLabel})
              </Text>
              <Text>
                Quantity {item.quantity} x {item.price}: {item.lineTotal}
              </Text>
            </Section>
          ))}
          <Hr />
          <Heading as="h2">Summary</Heading>
          <Text>Subtotal: {subtotal}</Text>
          <Text>Shipping: {shipping}</Text>
          <Text>Tax: {tax}</Text>
          <Text>Total: {total}</Text>
          <Hr />
          <Heading as="h2">Shipping address</Heading>
          {shippingAddress.map((line) => (
            <Text key={line}>{line}</Text>
          ))}
        </Container>
      </Body>
    </Html>
  );
}

