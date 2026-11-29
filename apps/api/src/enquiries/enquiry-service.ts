import type { EnquiryInput } from "@catalogue/shared";
import type { CatalogueService } from "../catalogue/catalogue-service";
import { EmailDeliveryError, type EmailSender } from "../email/email-sender";
import type { Logger } from "../logger";
import { composeEnquiryEmail } from "./enquiry-email";

export interface EnquirySettings {
  salesInbox: string;
  fromAddress: string;
}

export type EnquiryOutcome = "sent" | "discarded" | "product-not-found";

export function createEnquiryService(deps: {
  catalogue: CatalogueService;
  emailSender: EmailSender;
  settings: EnquirySettings;
  logger: Logger;
}) {
  return {
    /** Emails a validated enquiry to the sales inbox. The email is the record of the enquiry (no database). */
    async submit(enquiry: EnquiryInput): Promise<EnquiryOutcome> {
      if (enquiry.website) {
        deps.logger.warn("Discarded enquiry: honeypot field was filled", { productId: enquiry.productId });
        return "discarded";
      }

      const product = await deps.catalogue.getProduct(enquiry.productId);
      if (!product) return "product-not-found";

      const { subject, text, html } = composeEnquiryEmail(enquiry, product);
      try {
        await deps.emailSender.send({
          to: deps.settings.salesInbox,
          from: deps.settings.fromAddress,
          replyTo: enquiry.email,
          subject,
          text,
          html,
        });
      } catch (err) {
        throw new EmailDeliveryError("Enquiry email could not be sent", { cause: err });
      }
      deps.logger.info("Enquiry sent to sales inbox", { productId: product.id });
      return "sent";
    },
  };
}

export type EnquiryService = ReturnType<typeof createEnquiryService>;
