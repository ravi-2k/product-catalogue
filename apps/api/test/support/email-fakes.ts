import type { EmailMessage, EmailSender } from "../../src/email/email-sender";

/** Stand-in for the external email provider: records every message instead of sending it. */
export function createRecordingEmailSender() {
  const sent: EmailMessage[] = [];
  let failure: Error | undefined;
  const sender: EmailSender = {
    async send(message) {
      if (failure) throw failure;
      sent.push(message);
    },
  };
  return {
    sender,
    sent,
    failWith(error: Error) {
      failure = error;
    },
  };
}
