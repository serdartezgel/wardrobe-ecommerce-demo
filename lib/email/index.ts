import type { ReactElement } from "react";
import { Resend } from "resend";

type SendEmailParams = {
  to: string;
  subject: string;
  react: ReactElement;
};

type SendEmailOptions = {
  idempotencyKey: string;
};

export async function sendEmail(
  params: SendEmailParams,
  options: SendEmailOptions
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  if (!from) {
    throw new Error("RESEND_FROM_EMAIL is not configured.");
  }

  const resend = new Resend(apiKey);

  const { error } = await resend.emails.send(
    {
      from,
      to: [params.to],
      subject: params.subject,
      react: params.react,
    },
    {
      idempotencyKey: options.idempotencyKey,
    }
  );

  if (error) {
    throw new Error(`${error.name}: ${error.message}`);
  }
}
