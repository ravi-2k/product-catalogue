import request from "supertest";
import { describe, expect, it } from "vitest";
import { buildTestApp } from "./support/build-test-app";

describe("API error responses", () => {
  it("answers an unknown API route with a NOT_FOUND error body", async () => {
    const res = await request(buildTestApp()).get("/api/does-not-exist");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: { code: "NOT_FOUND", message: "Route GET /api/does-not-exist not found" },
    });
  });

  it("rejects a malformed JSON body with a VALIDATION_ERROR and no internal details", async () => {
    const res = await request(buildTestApp())
      .post("/api/anything")
      .set("Content-Type", "application/json")
      .send('{"name": "Ada",');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: { code: "VALIDATION_ERROR", message: "Request body could not be parsed" },
    });
  });
});
