import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
} from "@react-email/components";

type PasswordResetEmailProps = {
  resetUrl: string;
  email: string;
  storeName: string;
};

export function PasswordResetEmail({
  resetUrl,
  email,
  storeName,
}: PasswordResetEmailProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>This secure password link expires in 1 hour.</Preview>
      <Body>
        <Container>
          <Heading>Set your password</Heading>
          <Text>
            A secure password link was requested for your {storeName} account:{" "}
            {email}.
          </Text>
          <Text>
            Use the button below to continue. This link expires in 1 hour and can
            only be used once.
          </Text>
          <Button href={resetUrl}>Set password</Button>
          <Hr />
          <Text>
            If you did not request this, you can ignore this email. Your
            password will stay the same.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

PasswordResetEmail.PreviewProps = {
  resetUrl: "https://example.com/reset-password?token=example",
  email: "customer@example.com",
  storeName: "Wardrobe",
} satisfies PasswordResetEmailProps;
