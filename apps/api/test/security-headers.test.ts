import request from "supertest";
import { describe, expect, it } from "vitest";
import { buildTestApp } from "./support/build-test-app";

describe("security headers", () => {
  it("sends hardening headers and does not advertise the server framework", async () => {
    const res = await request(buildTestApp()).get("/api/health");

    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});
