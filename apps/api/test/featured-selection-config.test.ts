import { describe, expect, it } from "vitest";
import { buildTestApp } from "./support/build-test-app";

describe("featured selection configuration", () => {
  it("refuses to start when the home page does not list exactly 5 products", () => {
    expect(() => buildTestApp({ featuredSelection: { home: ["1", "2"], categories: {} } })).toThrow(
      /Invalid featured selection[\s\S]*home: .*5/,
    );
  });

  it("refuses to start when a category's list is not a list of product ids", () => {
    expect(() =>
      buildTestApp({ featuredSelection: { home: ["1", "2", "3", "5", "9"], categories: { electronics: "9" } } }),
    ).toThrow(/Invalid featured selection[\s\S]*categories\.electronics/);
  });

  it("treats a missing categories section as 'no category is featured'", () => {
    expect(() => buildTestApp({ featuredSelection: { home: ["1", "2", "3", "5", "9"] } })).not.toThrow();
  });
});
