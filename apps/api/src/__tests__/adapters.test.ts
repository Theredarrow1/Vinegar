import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ManufacturerWhereToBuyAdapter,
  SearchEngineAdapter,
  ResolverContext,
  getIntegrationNotes,
} from "../adapters";

const baseContext: ResolverContext = {
  title: "Sony WH-1000XM5 Headphones",
  brand: "Sony",
  model: "WH-1000XM5",
  gtin: "012345678905",
  mpn: "WH-1000XM5",
  image: null,
  sourceUrl: "https://example.com/product",
  hasManufacturerOffers: true,
};

describe("Adapters", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllGlobals();
  });

  describe("ManufacturerWhereToBuyAdapter", () => {
    const adapter = new ManufacturerWhereToBuyAdapter();

    it("should have correct name", () => {
      expect(adapter.name).toBe("ManufacturerWhereToBuy");
    });

    it("should resolve when context has GTIN", () => {
      expect(adapter.canResolve(baseContext)).toBe(true);
    });

    it("should return empty when no provider matches brand", async () => {
      process.env.MANUFACTURER_WTB_PROVIDERS = JSON.stringify([
        { brand: "Samsung", endpoint: "https://api.samsung.com/wtb" },
      ]);

      const offers = await adapter.findOffers(baseContext);
      expect(offers).toEqual([]);
    });

    it("should fetch and normalize offers from manufacturer API", async () => {
      process.env.MANUFACTURER_WTB_PROVIDERS = JSON.stringify([
        {
          brand: "Sony",
          endpoint: "https://api.sony.example.com/where-to-buy",
          apiKey: "test-key",
          apiKeyHeader: "x-api-key",
        },
      ]);

      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          offers: [
            {
              retailer: "Best Buy",
              link: "https://www.bestbuy.com/site/123",
              price: "$249.99",
              shipping: "Free shipping",
              availability: "In Stock",
            },
          ],
        }),
      });
      vi.stubGlobal("fetch", fetchMock);

      const offers = await adapter.findOffers(baseContext);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(offers).toHaveLength(1);
      expect(offers[0]).toMatchObject({
        retailer: "Best Buy",
        retailerUrl: "https://www.bestbuy.com/site/123",
        price: 249.99,
        shipping: 0,
        total: 249.99,
        confidence: "exact",
      });
      expect(offers[0].evidence.matchedOn).toContain("gtin");
    });
  });

  describe("SearchEngineAdapter", () => {
    const adapter = new SearchEngineAdapter();

    it("should have correct name", () => {
      expect(adapter.name).toBe("SearchEngine");
    });

    it("should require a title to resolve", () => {
      const context: ResolverContext = { ...baseContext, title: "   " };
      expect(adapter.canResolve(context)).toBe(false);
    });

    it("should return empty if SERPAPI key is missing", async () => {
      delete process.env.SERPAPI_API_KEY;
      const offers = await adapter.findOffers(baseContext);
      expect(offers).toEqual([]);
    });

    it("should fetch and normalize Google Shopping results from SerpAPI", async () => {
      process.env.SERPAPI_API_KEY = "test-key";
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          shopping_results: [
            {
              title: "Sony WH-1000XM5 Wireless Headphones",
              seller: "Amazon",
              link: "https://www.amazon.com/dp/example",
              extracted_price: 259.99,
              shipping: "Free shipping",
              availability: "In stock",
            },
            {
              title: "Sony Headphones Bundle",
              seller: "eBay",
              link: "https://www.ebay.com/itm/example",
              extracted_price: 229.99,
              shipping: "$5.00",
              availability: "In stock",
            },
          ],
        }),
      });
      vi.stubGlobal("fetch", fetchMock);

      const offers = await adapter.findOffers(baseContext);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(offers).toHaveLength(2);
      expect(offers[0].retailer).toBe("Amazon");
      expect(offers[0].confidence).toBe("exact");
      expect(offers[1].retailer).toBe("eBay");
      expect(offers[1].confidence).toBe("possible");
    });
  });

  describe("getIntegrationNotes", () => {
    it("should report missing integration configuration", () => {
      delete process.env.SERPAPI_API_KEY;
      delete process.env.MANUFACTURER_WTB_PROVIDERS;

      const notes = getIntegrationNotes();

      expect(notes.search).toHaveLength(1);
      expect(notes.manufacturer).toHaveLength(1);
    });
  });
});
