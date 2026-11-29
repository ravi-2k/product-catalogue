import request from "supertest";
import { describe, expect, it } from "vitest";
import { buildTestApp, createRecordingLogger } from "./support/build-test-app";
import { catalogue, categories, defaultFeaturedSelection } from "./support/catalogue-fakes";

const withCategoryFeatured = (categoryLists: Record<string, string[]>) => ({
  ...defaultFeaturedSelection,
  categories: categoryLists,
});

describe("GET /api/categories", () => {
  it("lists every category once, with its slug and display name", async () => {
    const res = await request(buildTestApp()).get("/api/categories");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([categories.mens, categories.jewelery, categories.electronics]);
  });
});

describe("GET /api/categories/:slug", () => {
  it("returns the category's top rated products in the owner's order, then the rest of the category", async () => {
    const app = buildTestApp({ featuredSelection: withCategoryFeatured({ "mens-clothing": ["3", "1"] }) });

    const res = await request(app).get("/api/categories/mens-clothing");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      category: categories.mens,
      topRated: [catalogue.jacket, catalogue.backpack],
      others: [catalogue.tShirt],
    });
  });

  it("lists every product under 'others' when the owner featured nothing in that category", async () => {
    const res = await request(buildTestApp()).get("/api/categories/electronics");

    expect(res.body).toEqual({
      category: categories.electronics,
      topRated: [],
      others: [catalogue.hardDrive, catalogue.monitor],
    });
  });

  it("ignores (and warns about) a featured id that belongs to a different category", async () => {
    const { logger, entries } = createRecordingLogger();
    const app = buildTestApp({
      logger,
      featuredSelection: withCategoryFeatured({ jewelery: ["9", "6"] }),
    });

    const res = await request(app).get("/api/categories/jewelery");

    expect(res.body.topRated).toEqual([catalogue.bracelet]);
    expect(res.body.others).toEqual([catalogue.ring]);
    expect(entries).toContainEqual(
      expect.objectContaining({ level: "warn", meta: { productId: "9", list: "category:jewelery" } }),
    );
  });

  it("answers NOT_FOUND for an unknown category", async () => {
    const res = await request(buildTestApp()).get("/api/categories/garden-furniture");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { code: "NOT_FOUND", message: "Category not found" } });
  });
});
