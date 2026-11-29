import express from "express";
import helmet from "helmet";
import { createCachedProductSource } from "./catalogue/cached-product-source";
import { createCatalogueService } from "./catalogue/catalogue-service";
import { parseFeaturedSelection } from "./catalogue/featured-selection";
import type { ProductSource } from "./catalogue/product-source";
import type { EmailSender } from "./email/email-sender";
import { createEnquiryService, type EnquirySettings } from "./enquiries/enquiry-service";
import { catalogueRoutes } from "./http/catalogue-routes";
import { enquiryRoutes, type EnquiryRateLimit } from "./http/enquiry-routes";
import { errorHandler, notFoundHandler } from "./http/errors";
import type { Logger } from "./logger";

export interface AppDeps {
  logger: Logger;
  productSource: ProductSource;
  /** Raw featured-selection config (e.g. parsed JSON); validated here so a bad file stops startup. */
  featuredSelection: unknown;
  /** How long product data is cached in memory. 0 (the default) disables caching. */
  productCacheTtlMs?: number;
  emailSender: EmailSender;
  enquiries: EnquirySettings & EnquiryRateLimit;
}

/**
 * Builds the HTTP app from its dependencies. The entry point (server.ts) wires real adapters;
 * tests wire fakes. Nothing in here reads the environment or opens sockets.
 */
export function createApp(deps: AppDeps) {
  const ttl = deps.productCacheTtlMs ?? 0;
  const productSource = ttl > 0 ? createCachedProductSource(deps.productSource, ttl) : deps.productSource;
  const catalogue = createCatalogueService({
    productSource,
    featuredSelection: parseFeaturedSelection(deps.featuredSelection),
    logger: deps.logger,
  });

  const enquiries = createEnquiryService({
    catalogue,
    emailSender: deps.emailSender,
    settings: deps.enquiries,
    logger: deps.logger,
  });

  const app = express();
  // The API runs behind one reverse proxy (nginx locally, a load balancer on AWS); trust it for req.ip.
  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(express.json({ limit: "10kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.use("/api", catalogueRoutes(catalogue));
  app.use("/api", enquiryRoutes(enquiries, deps.enquiries));

  app.use("/api", notFoundHandler);
  app.use(errorHandler(deps.logger));

  return app;
}
