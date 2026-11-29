import nodemailer from "nodemailer";
import type { EmailSender } from "./email-sender";

export interface SmtpOptions {
  host: string;
  port: number;
  secure?: boolean;
  user?: string;
  password?: string;
}

/**
 * SMTP adapter. Locally it talks to Mailpit; in production it can point at any SMTP relay, including
 * Amazon SES's SMTP endpoint, purely through configuration.
 */
export function createSmtpEmailSender({ host, port, secure = false, user, password }: SmtpOptions): EmailSender {
  const transport = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: user ? { user, pass: password } : undefined,
    connectionTimeout: 10_000,
  });
  return {
    async send(message) {
      await transport.sendMail(message);
    },
  };
}
