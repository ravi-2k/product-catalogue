import { Router } from "express";
import type { CatalogueService } from "../catalogue/catalogue-service";
import { AppError } from "./errors";

/** Thin HTTP adapter over the catalogue service: validate input, call the service, send the result. */
export function catalogueRoutes(catalogue: CatalogueService) {
  const router = Router();

  router.get("/featured", async (_req, res) => {
    res.json(await catalogue.getFeatured());
  });

  router.get("/products/:id", async (req, res) => {
    const product = await catalogue.getProduct(req.params.id);
    if (!product) throw new AppError("NOT_FOUND", "Product not found");
    res.json(product);
  });

  return router;
}
