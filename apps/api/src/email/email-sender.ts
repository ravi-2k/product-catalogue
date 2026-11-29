export interface EmailMessage {
  to: string;
  from: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}

/**
 * The port through which the API sends email. SMTP (Mailpit locally) is the first adapter; AWS SES, SendGrid,
 * etc. are new adapters implementing this same interface.
 */
export interface EmailSender {
  send(message: EmailMessage): Promise<void>;
}

/** Thrown when an email could not be handed to the email provider. */
export class EmailDeliveryError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "EmailDeliveryError";
  }
}
