import {
  apiErrorBodySchema,
  categoryPageSchema,
  enquiryReceivedSchema,
  categorySchema,
  productSchema,
  type Category,
  type CategoryPage,
  type ErrorCode,
  type FieldErrors,
  type Product,
} from "@catalogue/shared";
import { z } from "zod";

/** An API failure the UI can show. `code` drives behaviour; `message` is safe to display. */
export class ApiError extends Error {
  constructor(
    readonly code: ErrorCode | "NETWORK_ERROR",
    message: string,
    readonly status?: number,
    readonly details?: FieldErrors,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** The enquiry exactly as the customer typed it. The API applies the shared enquiry schema (trimming, blanks). */
export interface EnquiryFormValues {
  productId: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  website: string;
}

const GENERIC_MESSAGE = "Something went wrong. Please try again later.";

/**
 * The only place in the web app that knows API URLs. Requests go to the same origin under /api
 * (nginx or the Vite dev server forwards them), and responses are validated against the shared schemas.
 */
async function request<T>(path: string, schema: z.ZodType<T>, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(new URL(`/api${path}`, window.location.origin), init);
  } catch (err) {
    if (init.signal?.aborted) throw err;
    throw new ApiError("NETWORK_ERROR", "We couldn't reach the store. Check your connection and try again.");
  }

  const body: unknown = await res.json().catch(() => undefined);
  if (!res.ok) {
    const parsed = apiErrorBodySchema.safeParse(body);
    if (parsed.success) {
      const { code, message, details } = parsed.data.error;
      throw new ApiError(code, message, res.status, details);
    }
    throw new ApiError("INTERNAL_ERROR", GENERIC_MESSAGE, res.status);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ApiError("INTERNAL_ERROR", GENERIC_MESSAGE, res.status);
  return parsed.data;
}

export const api = {
  submitEnquiry: (enquiry: EnquiryFormValues) =>
    request("/enquiries", enquiryReceivedSchema, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiry),
    }),
  getFeatured: (signal?: AbortSignal): Promise<Product[]> => request("/featured", z.array(productSchema), { signal }),
  search: (term: string, signal?: AbortSignal): Promise<Product[]> =>
    request(`/products?q=${encodeURIComponent(term)}`, z.array(productSchema), { signal }),
  getProduct: (id: string, signal?: AbortSignal): Promise<Product> =>
    request(`/products/${encodeURIComponent(id)}`, productSchema, { signal }),
  getCategories: (signal?: AbortSignal): Promise<Category[]> =>
    request("/categories", z.array(categorySchema), { signal }),
  getCategoryPage: (slug: string, signal?: AbortSignal): Promise<CategoryPage> =>
    request(`/categories/${encodeURIComponent(slug)}`, categoryPageSchema, { signal }),
};
