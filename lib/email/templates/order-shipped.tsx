import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
} from "@react-email/components";

type OrderShippedEmailProps = {
  storeName: string;
  customerName: string;
  orderId: string;
  shippingMethod: string;
};

export function OrderShippedEmail({
  storeName,
  customerName,
  orderId,
  shippingMethod,
}: OrderShippedEmailProps) {
  return (
    <Html lang="en" dir="ltr">
      <Head>
        <title>Your {storeName} order #{orderId} has shipped</title>
      </Head>
      <Preview>
        Your {storeName} order #{orderId} has shipped.
      </Preview>
      <Body>
        <Container lang="en" dir="ltr">
          <Heading>Your order has shipped</Heading>
          <Text>
            Hi {customerName}, order #{orderId} is now on its way.
          </Text>
          <Text>Shipping method: {shippingMethod}.</Text>
          <Hr />
          <Text>
            Keep an eye on your account order history for the latest order
            status.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

