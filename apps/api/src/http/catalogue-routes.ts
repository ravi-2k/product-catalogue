import { Router } from "express";
import type { CatalogueService } from "../catalogue/catalogue-service";

/** Thin HTTP adapter over the catalogue service: validate input, call the service, send the result. */
export function catalogueRoutes(catalogue: CatalogueService) {
  const router = Router();

  router.get("/featured", async (_req, res) => {
    res.json(await catalogue.getFeatured());
  });

  return router;
}
