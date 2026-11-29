import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UpstreamUnavailableError } from "../src/catalogue/product-source";
import { buildTestApp } from "./support/build-test-app";
import { allProducts, createFakeProductSource } from "./support/catalogue-fakes";

const FIVE_MINUTES = 5 * 60 * 1000;

describe("product data caching", () => {
  afterEach(() => vi.useRealTimers());

  it("serves repeat requests within the cache lifetime without calling the data source again", async () => {
    const fake = createFakeProductSource();
    const app = buildTestApp({ productSource: fake.source, productCacheTtlMs: FIVE_MINUTES });

    await request(app).get("/api/featured").expect(200);
    await request(app).get("/api/featured").expect(200);

    expect(fake.calls.listProducts).toBe(1);
  });

  it("fetches fresh data once the cache lifetime has passed", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-01-01T10:00:00Z"));
    const fake = createFakeProductSource();
    const app = buildTestApp({ productSource: fake.source, productCacheTtlMs: FIVE_MINUTES });

    await request(app).get("/api/featured").expect(200);
    vi.setSystemTime(new Date("2026-01-01T10:05:01Z"));
    await request(app).get("/api/featured").expect(200);

    expect(fake.calls.listProducts).toBe(2);
  });

  it("does not cache a failure: the next request tries the data source again", async () => {
    let failNext = true;
    const fake = createFakeProductSource();
    const flaky = {
      ...fake.source,
      async listProducts() {
        if (failNext) {
          failNext = false;
          throw new UpstreamUnavailableError("temporary outage");
        }
        return allProducts;
      },
    };
    const app = buildTestApp({ productSource: flaky, productCacheTtlMs: FIVE_MINUTES });

    await request(app).get("/api/featured").expect(502);
    await request(app).get("/api/featured").expect(200);
  });
});
