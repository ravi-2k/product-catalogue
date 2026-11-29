import { afterEach, describe, expect, it, vi } from "vitest";
import recordedProducts from "./fixtures/fakestore-products.json";
import { createFakeStoreProductSource } from "../src/sources/fake-store-product-source";

const BASE_URL = "https://fakestore.test";

function stubFetch(handler: (url: string, init?: RequestInit) => Promise<Response>) {
  const fetchMock = vi.fn(handler);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));

function createSource(timeoutMs = 1000) {
  return createFakeStoreProductSource({ baseUrl: BASE_URL, timeoutMs });
}

describe("Fake Store product source", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("maps Fake Store products into the catalogue's product shape", async () => {
    const fetchMock = stubFetch(() => json(recordedProducts));

    const products = await createSource().listProducts();

    expect(fetchMock).toHaveBeenCalledWith(`${BASE_URL}/products`, expect.anything());
    expect(products).toHaveLength(4);
    expect(products[0]).toEqual({
      id: "1",
      title: "Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops",
      description: expect.stringContaining("Your perfect pack for everyday use"),
      price: { amount: 109.95, currency: "USD" },
      imageUrl: "https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png",
      category: { slug: "mens-clothing", name: "Men's clothing" },
    });
  });

  it("lists each category once, with a URL-safe slug and a readable name", async () => {
    stubFetch(() => json(recordedProducts));

    expect(await createSource().listCategories()).toEqual([
      { slug: "mens-clothing", name: "Men's clothing" },
      { slug: "jewelery", name: "Jewelery" },
      { slug: "electronics", name: "Electronics" },
      { slug: "womens-clothing", name: "Women's clothing" },
    ]);
  });

  it("finds a product by id, and returns nothing for an unknown id", async () => {
    stubFetch(() => json(recordedProducts));
    const source = createSource();

    expect((await source.getProduct("5"))?.title).toBe(
      "John Hardy Women's Legends Naga Gold & Silver Dragon Station Chain Bracelet",
    );
    expect(await source.getProduct("999")).toBeUndefined();
  });

  describe("reports the data source as unavailable", () => {
    it("when Fake Store answers with an error status", async () => {
      stubFetch(() => json({ message: "Service Unavailable" }, 503));

      await expect(createSource().listProducts()).rejects.toMatchObject({
        name: "UpstreamUnavailableError",
        message: "Fake Store responded with HTTP 503",
      });
    });

    it("when Fake Store does not answer within the timeout", async () => {
      stubFetch(
        (_url, init) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
          }),
      );

      await expect(createSource(20).listProducts()).rejects.toMatchObject({
        name: "UpstreamUnavailableError",
        message: "Fake Store did not respond within 20ms",
      });
    });

    it("when Fake Store returns data in an unexpected shape", async () => {
      stubFetch(() => json([{ id: "not-a-number", name: "renamed field" }]));

      await expect(createSource().listProducts()).rejects.toMatchObject({
        name: "UpstreamUnavailableError",
        message: "Fake Store returned an unexpected product payload",
      });
    });

    it("when Fake Store cannot be reached at all", async () => {
      stubFetch(() => Promise.reject(new TypeError("fetch failed")));

      await expect(createSource().listProducts()).rejects.toMatchObject({
        name: "UpstreamUnavailableError",
        message: "Fake Store could not be reached",
      });
    });
  });
});
