import request from "supertest";
import { describe, expect, it } from "vitest";
import { buildTestApp, createRecordingLogger } from "./support/build-test-app";
import { catalogue } from "./support/catalogue-fakes";

describe("GET /api/featured", () => {
  it("returns the owner's featured products in the configured order", async () => {
    const res = await request(buildTestApp()).get("/api/featured");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      catalogue.hardDrive,
      catalogue.backpack,
      catalogue.ring,
      catalogue.monitor,
      catalogue.tShirt,
    ]);
  });

  it("skips a featured id that no longer exists and warns about it, instead of failing the page", async () => {
    const { logger, entries } = createRecordingLogger();
    const app = buildTestApp({
      logger,
      featuredSelection: { home: ["1", "999", "5", "9", "10"], categories: {} },
    });

    const res = await request(app).get("/api/featured");

    expect(res.status).toBe(200);
    expect(res.body.map((p: { id: string }) => p.id)).toEqual(["1", "5", "9", "10"]);
    expect(entries).toContainEqual({
      level: "warn",
      message: "Featured product not found in product source",
      meta: { productId: "999", list: "home" },
    });
  });
});
