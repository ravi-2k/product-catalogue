import { z } from "zod";

/** Treats a blank optional field ("" or spaces) as "not given". */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), schema.optional());

/**
 * A customer's enquiry about one product. Shared so the form and the API validate identically.
 * Only the product id is accepted: the API looks the product up itself and never trusts product details
 * sent by the browser.
 */
export const enquiryInputSchema = z.object({
  productId: z.string().trim().min(1, "Choose a product"),
  name: z.string().trim().min(1, "Enter your name").max(100, "Name can be at most 100 characters"),
  email: z
    .string()
    .trim()
    .max(254, "Email can be at most 254 characters")
    .pipe(z.email("Enter a valid email address")),
  phone: optional(
    z
      .string()
      .trim()
      .max(30, "Phone can be at most 30 characters")
      .regex(/^[0-9 +\-()]+$/, "Phone numbers can only contain digits, spaces and + - ( )"),
  ),
  message: optional(z.string().trim().max(2000, "Message can be at most 2000 characters")),
  /** Honeypot: hidden from people, so only bots fill it in. Not validated, so bots get no signal. */
  website: z.string().optional(),
});

export type EnquiryInput = z.infer<typeof enquiryInputSchema>;

export const enquiryReceivedSchema = z.object({ status: z.literal("received") });
