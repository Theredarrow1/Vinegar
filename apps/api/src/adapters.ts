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

interface ManufacturerProvider {
  brand: string;
  endpoint: string;
  apiKey?: string;
  apiKeyHeader?: string;
  apiKeyQueryParam?: string;
}

interface ProviderIntegrationNotes {
  search: string[];
  manufacturer: string[];
}

const SEARCH_ENGINE_NAME = "google_shopping";
const SERP_API_URL = "https://serpapi.com/search.json";

function getSearchQuery(context: ResolverContext): string {
  const parts = [context.brand, context.model, context.title, context.gtin, context.mpn]
    .filter(Boolean)
    .join(" ");
  return parts.trim();
}

function toNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value !== "string") {
    return null;
  }
  const normalized = value.replace(/[^0-9.]/g, "");
  if (!normalized) {
    return null;
  }
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseShipping(value: unknown): number | null {
  if (typeof value === "string" && value.toLowerCase().includes("free")) {
    return 0;
  }
  return toNumber(value);
}

function normalizeOffer(
  rawOffer: Record<string, unknown>,
  evidence: string[],
  fallbackConfidence: Offer["confidence"]
): Offer | null {
  const retailer =
    typeof rawOffer.retailer === "string"
      ? rawOffer.retailer
      : typeof rawOffer.seller === "string"
      ? rawOffer.seller
      : typeof rawOffer.source === "string"
      ? rawOffer.source
      : typeof rawOffer.store === "string"
      ? rawOffer.store
      : typeof rawOffer.name === "string"
      ? rawOffer.name
      : null;

  const retailerUrl =
    typeof rawOffer.retailerUrl === "string"
      ? rawOffer.retailerUrl
      : typeof rawOffer.link === "string"
      ? rawOffer.link
      : typeof rawOffer.url === "string"
      ? rawOffer.url
      : null;

  if (!retailer || !retailerUrl) {
    return null;
  }

  const price = toNumber(rawOffer.price ?? rawOffer.extracted_price ?? rawOffer.current_price);
  const shipping = parseShipping(rawOffer.shipping ?? rawOffer.shipping_cost);
  const total = price !== null ? price + (shipping ?? 0) : null;
  const currency =
    typeof rawOffer.currency === "string"
      ? rawOffer.currency
      : typeof rawOffer.price_currency === "string"
      ? rawOffer.price_currency
      : "USD";
  const availability =
    typeof rawOffer.availability === "string"
      ? rawOffer.availability
      : typeof rawOffer.stock_status === "string"
      ? rawOffer.stock_status
      : null;

  return {
    retailer,
    retailerUrl,
    price,
    currency,
    shipping,
    total,
    availability,
    confidence: fallbackConfidence,
    evidence: {
      matchedOn: evidence,
    },
  };
}

function dedupeOffers(offers: Offer[]): Offer[] {
  const seen = new Set<string>();
  return offers.filter((offer) => {
    const key = `${offer.retailer.toLowerCase()}|${offer.retailerUrl}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function parseManufacturerProviders(rawProviders: string | undefined): ManufacturerProvider[] {
  if (!rawProviders) {
    return [];
  }
  try {
    const parsed = JSON.parse(rawProviders);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((provider): provider is ManufacturerProvider => {
      return (
        typeof provider === "object" &&
        provider !== null &&
        typeof provider.brand === "string" &&
        typeof provider.endpoint === "string"
      );
    });
  } catch {
    return [];
  }
}

function getAvailableManufacturerProviders(brand: string | null): ManufacturerProvider[] {
  const providers = parseManufacturerProviders(process.env.MANUFACTURER_WTB_PROVIDERS);
  if (!brand) {
    return [];
  }
  const normalizedBrand = brand.toLowerCase();
  return providers.filter((provider) => provider.brand.toLowerCase() === normalizedBrand);
}

function extractArrayPayload(data: unknown): Record<string, unknown>[] {
  if (Array.isArray(data)) {
    return data.filter((item): item is Record<string, unknown> => {
      return typeof item === "object" && item !== null;
    });
  }

  if (typeof data !== "object" || data === null) {
    return [];
  }

  const record = data as Record<string, unknown>;
  const keys = ["offers", "results", "items", "retailers"];
  for (const key of keys) {
    const candidate = record[key];
    if (Array.isArray(candidate)) {
      return candidate.filter((item): item is Record<string, unknown> => {
        return typeof item === "object" && item !== null;
      });
    }
  }
  return [];
}

async function fetchJson(url: URL, init?: RequestInit): Promise<unknown> {
  const response = await fetch(url, init);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

export function getIntegrationNotes(): ProviderIntegrationNotes {
  const notes: ProviderIntegrationNotes = {
    search: [],
    manufacturer: [],
  };

  if (!process.env.SERPAPI_API_KEY) {
    notes.search.push(
      "Search adapter not configured. Set SERPAPI_API_KEY to enable Google Shopping results."
    );
  }

  const rawProviders = process.env.MANUFACTURER_WTB_PROVIDERS;
  if (!rawProviders) {
    notes.manufacturer.push(
      "Manufacturer adapter not configured. Set MANUFACTURER_WTB_PROVIDERS to enable brand where-to-buy APIs."
    );
    return notes;
  }

  const parsedProviders = parseManufacturerProviders(rawProviders);
  if (parsedProviders.length === 0) {
    notes.manufacturer.push(
      "Manufacturer adapter misconfigured. MANUFACTURER_WTB_PROVIDERS must be a JSON array with brand and endpoint."
    );
  }

  return notes;
}

export class ManufacturerWhereToBuyAdapter implements OfferAdapter {
  name = "ManufacturerWhereToBuy";

  canResolve(context: ResolverContext): boolean {
    return context.hasManufacturerOffers || !!(context.gtin || context.mpn || context.brand);
  }

  async findOffers(context: ResolverContext): Promise<Offer[]> {
    const providers = getAvailableManufacturerProviders(context.brand);
    if (providers.length === 0) {
      return [];
    }

    const identifierEvidence = context.gtin ? ["gtin"] : context.mpn ? ["mpn"] : ["brand+model+title"];
    const confidence: Offer["confidence"] = context.gtin || context.mpn ? "exact" : "possible";

    const offerBatches = await Promise.all(
      providers.map(async (provider) => {
        const endpoint = new URL(provider.endpoint);
        endpoint.searchParams.set("title", context.title);
        if (context.brand) endpoint.searchParams.set("brand", context.brand);
        if (context.model) endpoint.searchParams.set("model", context.model);
        if (context.gtin) endpoint.searchParams.set("gtin", context.gtin);
        if (context.mpn) endpoint.searchParams.set("mpn", context.mpn);

        if (provider.apiKey) {
          if (provider.apiKeyQueryParam) {
            endpoint.searchParams.set(provider.apiKeyQueryParam, provider.apiKey);
          }
        }

        const headers: Record<string, string> = {};
        if (provider.apiKey && provider.apiKeyHeader) {
          headers[provider.apiKeyHeader] = provider.apiKey;
        }

        const responseData = await fetchJson(endpoint, Object.keys(headers).length ? { headers } : undefined);
        const rawOffers = extractArrayPayload(responseData);
        return rawOffers
          .map((rawOffer) => normalizeOffer(rawOffer, identifierEvidence, confidence))
          .filter((offer): offer is Offer => offer !== null);
      })
    );

    return dedupeOffers(offerBatches.flat());
  }
}

export class SearchEngineAdapter implements OfferAdapter {
  name = "SearchEngine";

  canResolve(context: ResolverContext): boolean {
    return context.title.trim().length > 0;
  }

  async findOffers(context: ResolverContext): Promise<Offer[]> {
    const apiKey = process.env.SERPAPI_API_KEY;
    if (!apiKey) {
      return [];
    }

    const query = getSearchQuery(context);
    if (!query) {
      return [];
    }

    const endpoint = new URL(SERP_API_URL);
    endpoint.searchParams.set("engine", SEARCH_ENGINE_NAME);
    endpoint.searchParams.set("q", query);
    endpoint.searchParams.set("api_key", apiKey);
    endpoint.searchParams.set("hl", "en");
    endpoint.searchParams.set("gl", "us");
    endpoint.searchParams.set("num", "20");

    const data = await fetchJson(endpoint);
    if (typeof data !== "object" || data === null) {
      return [];
    }

    const results = (data as Record<string, unknown>).shopping_results;
    if (!Array.isArray(results)) {
      return [];
    }

    const offers = results
      .filter((result): result is Record<string, unknown> => typeof result === "object" && result !== null)
      .map((result) => {
        const title = typeof result.title === "string" ? result.title.toLowerCase() : "";
        const modelMatch = context.model ? title.includes(context.model.toLowerCase()) : false;
        const brandMatch = context.brand ? title.includes(context.brand.toLowerCase()) : false;
        const confidence: Offer["confidence"] = modelMatch && brandMatch ? "exact" : "possible";
        const evidence = modelMatch && brandMatch ? ["brand+model+title"] : ["title+brand"];
        return normalizeOffer(result, evidence, confidence);
      })
      .filter((offer): offer is Offer => offer !== null);

    return dedupeOffers(offers);
  }
}
