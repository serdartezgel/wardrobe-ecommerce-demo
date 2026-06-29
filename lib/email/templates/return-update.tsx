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

type ReturnUpdateEmailProps = {
  storeName: string;
  customerName: string;
  orderId: string;
  outcome: "approved" | "rejected";
};

export function ReturnUpdateEmail({
  storeName,
  customerName,
  orderId,
  outcome,
}: ReturnUpdateEmailProps) {
  const isApproved = outcome === "approved";
  const title = isApproved
    ? "Your return request was approved"
    : "Your return request was rejected";

  return (
    <Html lang="en" dir="ltr">
      <Head>
        <title>{title} for order #{orderId}</title>
      </Head>
      <Preview>
        {storeName} return update for order #{orderId}: {outcome}.
      </Preview>
      <Body>
        <Container lang="en" dir="ltr">
          <Heading>{title}</Heading>
          <Text>
            Hi {customerName}, we reviewed your return request for order #
            {orderId}.
          </Text>
          {isApproved ? (
            <Text>
              Your return was approved. Our team will continue the refund
              process from the dashboard workflow.
            </Text>
          ) : (
            <Text>
              Your return was rejected. The order remains closed after review.
            </Text>
          )}
          <Hr />
          <Text>
            You can review the current status from your account order history.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

