import { searchTermSchema } from "@catalogue/shared";
import { Router } from "express";
import { z } from "zod";
import type { CatalogueService } from "../catalogue/catalogue-service";
import { AppError } from "./errors";
import { parseOrThrow } from "./validation";

const searchQuerySchema = z.object({ q: searchTermSchema.optional() });

/** Thin HTTP adapter over the catalogue service: validate input, call the service, send the result. */
export function catalogueRoutes(catalogue: CatalogueService) {
  const router = Router();

  router.get("/featured", async (_req, res) => {
    res.json(await catalogue.getFeatured());
  });

  router.get("/products", async (req, res) => {
    const { q } = parseOrThrow(searchQuerySchema, req.query, "Invalid search");
    res.json(await catalogue.search(q));
  });

  router.get("/products/:id", async (req, res) => {
    const product = await catalogue.getProduct(req.params.id);
    if (!product) throw new AppError("NOT_FOUND", "Product not found");
    res.json(product);
  });

  router.get("/categories", async (_req, res) => {
    res.json(await catalogue.listCategories());
  });

  router.get("/categories/:slug", async (req, res) => {
    const page = await catalogue.getCategoryPage(req.params.slug);
    if (!page) throw new AppError("NOT_FOUND", "Category not found");
    res.json(page);
  });

  return router;
}
