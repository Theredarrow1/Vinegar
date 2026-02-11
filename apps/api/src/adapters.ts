import { Offer } from "@vinegar/shared";

export interface ResolverContext {
  title: string;
  brand: string | null;
  model: string | null;
  gtin: string | null;
  mpn: string | null;
  image: string | null;
  sourceUrl: string;
  hasManufacturerOffers: boolean;
}

export interface OfferAdapter {
  name: string;
  canResolve(context: ResolverContext): boolean;
  findOffers(context: ResolverContext): Promise<Offer[]>;
}

/**
 * ManufacturerWhereToBuyAdapter
 * Looks for manufacturer URLs in the parsed product data
 * For MVP, this is a stub that returns mocked data
 * TODO: Integrate with real manufacturer Where to Buy APIs (Best Buy, Amazon, etc.)
 */
export class ManufacturerWhereToBuyAdapter implements OfferAdapter {
  name = "ManufacturerWhereToBuy";

  canResolve(context: ResolverContext): boolean {
    return context.hasManufacturerOffers || !!(context.gtin || context.mpn);
  }

  async findOffers(context: ResolverContext): Promise<Offer[]> {
    // TODO: Call real product search APIs here
    // For now, return mocked data to show the format
    if (context.gtin === "012345678905" || context.title.includes("Test Product")) {
      return [
        {
          retailer: "Best Buy",
          retailerUrl: "https://bestbuy.com/site/test-product",
          price: 249.99,
          currency: "USD",
          shipping: 0,
          total: 249.99,
          availability: "In Stock",
          confidence: "exact",
          evidence: {
            matchedOn: ["gtin"],
          },
        },
        {
          retailer: "Walmart",
          retailerUrl: "https://walmart.com/ip/test-product",
          price: 239.99,
          currency: "USD",
          shipping: 4.99,
          total: 244.98,
          availability: "In Stock",
          confidence: "exact",
          evidence: {
            matchedOn: ["gtin"],
          },
        },
      ];
    }
    return [];
  }
}

/**
 * SearchEngineAdapter
 * Uses a product search service to find matching offers
 * TODO: Integrate with Google Shopping, Bing Shopping, or similar APIs
 */
export class SearchEngineAdapter implements OfferAdapter {
  name = "SearchEngine";

  canResolve(context: ResolverContext): boolean {
    return true; // Can always try to find by search
  }

  async findOffers(context: ResolverContext): Promise<Offer[]> {
    // TODO: Call Google Shopping API or similar with:
    // - title, brand, model, gtin, mpn as search terms
    // Return results filtered by identifier match confidence

    // For MVP, return mocked data to demonstrate search results
    if (context.brand && context.model) {
      return [
        {
          retailer: "Amazon",
          retailerUrl: `https://amazon.com/s?k=${encodeURIComponent(context.title)}`,
          price: 259.99,
          currency: "USD",
          shipping: null,
          total: 259.99,
          availability: "In Stock",
          confidence: "possible",
          evidence: {
            matchedOn: ["brand+model+title"],
          },
        },
        {
          retailer: "eBay",
          retailerUrl: `https://ebay.com/sch/i.html?_nkw=${encodeURIComponent(context.title)}`,
          price: 229.99,
          currency: "USD",
          shipping: 5.0,
          total: 234.99,
          availability: "In Stock",
          confidence: "possible",
          evidence: {
            matchedOn: ["title+brand"],
          },
        },
      ];
    }
    return [];
  }
}
