import request from "supertest";
import { describe, expect, it } from "vitest";
import { buildTestApp } from "./support/build-test-app";
import { aProduct, categories, createFakeProductSource } from "./support/catalogue-fakes";

const jacket = aProduct({ title: "Mens Casual Slim Fit Jacket", description: "Warm winter wear.", category: categories.mens });
const tee = aProduct({ title: "Basic Tee", description: "Soft 100% COTTON, breathable.", category: categories.mens });
const ring = aProduct({ title: "Dragon Ring", description: "Sterling silver.", category: categories.jewelery });
const drive = aProduct({ title: "Portable Hard Drive", description: "2TB storage.", category: categories.electronics });

function search(q?: string) {
  const app = buildTestApp({ productSource: createFakeProductSource([jacket, tee, ring, drive]).source });
  return request(app)
    .get("/api/products")
    .query(q === undefined ? {} : { q });
}

describe("GET /api/products (search)", () => {
  it("returns every product when no search term is given", async () => {
    const res = await search();

    expect(res.status).toBe(200);
    expect(res.body).toEqual([jacket, tee, ring, drive]);
  });

  it("matches the title, ignoring case", async () => {
    expect((await search("JACKET")).body).toEqual([jacket]);
  });

  it("matches the description", async () => {
    expect((await search("cotton")).body).toEqual([tee]);
  });

  it("matches the category name", async () => {
    expect((await search("jewel")).body).toEqual([ring]);
  });

  it("ignores spaces around the search term", async () => {
    expect((await search("  ring  ")).body).toEqual([ring]);
  });

  it("returns an empty list when nothing matches", async () => {
    const res = await search("bicycle");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("rejects a blank search term", async () => {
    const res = await search("   ");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid search",
        details: { q: ["Enter a search term"] },
      },
    });
  });

  it("rejects a search term longer than 100 characters", async () => {
    const res = await search("a".repeat(101));

    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual({ q: ["Search terms can be at most 100 characters"] });
  });
});
