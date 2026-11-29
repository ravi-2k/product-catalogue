import express from "express";
import helmet from "helmet";
import { errorHandler, notFoundHandler } from "./http/errors";
import type { Logger } from "./logger";

export interface AppDeps {
  logger: Logger;
}

/**
 * Builds the HTTP app from its dependencies. The entry point (server.ts) wires real adapters;
 * tests wire fakes. Nothing in here reads the environment or opens sockets.
 */
export function createApp(deps: AppDeps) {
  const app = express();
  // The API runs behind one reverse proxy (nginx locally, a load balancer on AWS); trust it for req.ip.
  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(express.json({ limit: "10kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api", notFoundHandler);
  app.use(errorHandler(deps.logger));

  return app;
}
