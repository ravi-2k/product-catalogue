import request from "supertest";
import { describe, expect, it } from "vitest";
import { UpstreamUnavailableError } from "../src/catalogue/product-source";
import { buildTestApp, createRecordingLogger } from "./support/build-test-app";
import { createFakeProductSource } from "./support/catalogue-fakes";

/** Every endpoint that reads product data must degrade the same way. */
const productDataEndpoints = ["/api/featured", "/api/products/1", "/api/categories", "/api/categories/jewelery", "/api/products?q=ring"];

describe("when the product data source fails", () => {
  it.each(productDataEndpoints)("%s answers 502 UPSTREAM_UNAVAILABLE without exposing the cause", async (path) => {
    const fake = createFakeProductSource();
    fake.failWith(new UpstreamUnavailableError("fakestoreapi.com timed out after 5000ms"));

    const res = await request(buildTestApp({ productSource: fake.source })).get(path);

    expect(res.status).toBe(502);
    expect(res.body).toEqual({
      error: {
        code: "UPSTREAM_UNAVAILABLE",
        message: "Product information is temporarily unavailable. Please try again shortly.",
      },
    });
  });

  it("answers 500 INTERNAL_ERROR for an unexpected failure, logging it but never leaking it", async () => {
    const { logger, entries } = createRecordingLogger();
    const fake = createFakeProductSource();
    fake.failWith(new TypeError("Cannot read properties of undefined (reading 'price')"));

    const res = await request(buildTestApp({ logger, productSource: fake.source })).get("/api/featured");

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again later." },
    });
    expect(JSON.stringify(res.body)).not.toContain("price");
    expect(entries.some((e) => e.level === "error")).toBe(true);
  });
});
