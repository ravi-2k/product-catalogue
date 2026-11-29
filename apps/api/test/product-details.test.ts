import request from "supertest";
import { describe, expect, it } from "vitest";
import { buildTestApp } from "./support/build-test-app";
import { catalogue } from "./support/catalogue-fakes";

describe("GET /api/products/:id", () => {
  it("returns the product with that id", async () => {
    const res = await request(buildTestApp()).get("/api/products/5");

    expect(res.status).toBe(200);
    expect(res.body).toEqual(catalogue.ring);
  });

  it("answers NOT_FOUND for an id that matches no product", async () => {
    const res = await request(buildTestApp()).get("/api/products/999");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { code: "NOT_FOUND", message: "Product not found" } });
  });
});
