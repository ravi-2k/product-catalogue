import { enquiryInputSchema } from "@catalogue/shared";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import type { EnquiryService } from "../enquiries/enquiry-service";
import { AppError } from "./errors";
import { parseOrThrow } from "./validation";

export interface EnquiryRateLimit {
  rateLimitWindowMs: number;
  rateLimitMax: number;
}

export function enquiryRoutes(enquiries: EnquiryService, { rateLimitWindowMs, rateLimitMax }: EnquiryRateLimit) {
  const router = Router();

  // Per-IP limit on submissions (in-memory; use a shared store such as Redis when running several instances).
  const limiter = rateLimit({
    windowMs: rateLimitWindowMs,
    limit: rateLimitMax,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, _res, next) =>
      next(new AppError("RATE_LIMITED", "Too many enquiries. Please wait a few minutes and try again.")),
  });

  router.post("/enquiries", limiter, async (req, res) => {
    const enquiry = parseOrThrow(enquiryInputSchema, req.body, "Please check the highlighted fields");
    const outcome = await enquiries.submit(enquiry);
    if (outcome === "product-not-found") throw new AppError("NOT_FOUND", "Product not found");
    // A discarded (bot) submission gets the same answer as a real one, so bots learn nothing.
    res.status(201).json({ status: "received" });
  });

  return router;
}
