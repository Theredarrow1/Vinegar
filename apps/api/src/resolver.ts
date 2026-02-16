import { isLocalAddress, extractDomain, Offer, Product } from "@vinegar/shared";
import { parseUrl } from "./parser";
import {
  ManufacturerWhereToBuyAdapter,
  SearchEngineAdapter,
  ResolverContext,
  OfferAdapter,
  getIntegrationNotes,
} from "./adapters";

export interface ResolveResult {
  inputUrl: string;
  product: Product;
  matches: {
    exact: Offer[];
    possible: Offer[];
  };
  notes: string[];
}

export class ProductResolver {
  private adapters: OfferAdapter[] = [
    new ManufacturerWhereToBuyAdapter(),
    new SearchEngineAdapter(),
  ];

  async resolve(url: string): Promise<ResolveResult> {
    const notes: string[] = [];

    // 1. Validate URL and check SSRF protection
    try {
      const urlObj = new URL(url);
      if (isLocalAddress(urlObj.hostname)) {
        throw new Error("Cannot resolve local/private network addresses");
      }
    } catch (error) {
      throw new Error(
        `Invalid URL: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }

    // 2. Parse the URL to extract product metadata
    let metadata;
    try {
      metadata = await parseUrl(url);
    } catch (error) {
      throw new Error(
        `Failed to parse product page: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }

    // 3. Build resolver context
    const context: ResolverContext = {
      title: metadata.title,
      brand: metadata.brand,
      model: metadata.model,
      gtin: metadata.gtin,
      mpn: metadata.mpn,
      image: metadata.image,
      sourceUrl: url,
      hasManufacturerOffers: metadata.hasManufacturerOffers,
    };

    // 4. Run applicable adapters to find offers
    const allOffers: Offer[] = [];
    for (const adapter of this.adapters) {
      if (adapter.canResolve(context)) {
        try {
          const offers = await adapter.findOffers(context);
          allOffers.push(...offers);
        } catch (error) {
          notes.push(
            `Adapter "${adapter.name}" failed: ${error instanceof Error ? error.message : "Unknown error"}`
          );
        }
      }
    }

    // 5. Separate exact and possible matches
    const exact = allOffers.filter((o) => o.confidence === "exact");
    const possible = allOffers.filter((o) => o.confidence === "possible");

    // 6. Add metadata notes
    if (!context.gtin && !context.mpn) {
      notes.push(
        "No exact identifiers (GTIN/MPN) found. Matches are based on product title and brand."
      );
    }
    if (exact.length === 0 && possible.length === 0) {
      const integrationNotes = getIntegrationNotes();
      notes.push(...integrationNotes.manufacturer, ...integrationNotes.search);
      notes.push(
        "No offers found. This may be a newer or region-specific product."
      );
    }

    const product: Product = {
      title: context.title,
      brand: context.brand,
      model: context.model,
      gtin: context.gtin,
      mpn: context.mpn,
      image: context.image,
    };

    return {
      inputUrl: url,
      product,
      matches: { exact, possible },
      notes,
    };
  }
}
