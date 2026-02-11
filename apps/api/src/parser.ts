import { load } from "cheerio";
import https from "https";
import http from "http";

export interface JsonLdProduct {
  "@type"?: string | string[];
  name?: string;
  brand?: {
    name?: string;
  } | string;
  model?: string;
  gtin?: string;
  gtin13?: string;
  gtin12?: string;
  gtin14?: string;
  mpn?: string;
  image?: string | string[];
  offers?: {
    "@type"?: string;
    url?: string;
    price?: string | number;
    priceCurrency?: string;
    availability?: string;
    shippingDetails?: {
      shippingRate?: {
        priceCurrency?: string;
        price?: string | number;
      };
    };
  }[];
  url?: string;
  sameAs?: string | string[];
}

export interface ParsedMetadata {
  title: string;
  brand: string | null;
  model: string | null;
  gtin: string | null;
  mpn: string | null;
  image: string | null;
  hasManufacturerOffers: boolean;
}

// Fetch URL using native Node.js modules
async function fetchUrl(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith("https") ? https : http;
    
    const request = protocol.get(
      url,
      {
        timeout: 10000,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      },
      (response) => {
        let data = "";

        // Handle redirects
        if (
          response.statusCode &&
          response.statusCode >= 300 &&
          response.statusCode < 400 &&
          response.headers.location
        ) {
          request.destroy();
          fetchUrl(response.headers.location).then(resolve).catch(reject);
          return;
        }

        response.on("data", (chunk) => {
          data += chunk;
        });

        response.on("end", () => {
          if (response.statusCode === 200) {
            resolve(data);
          } else {
            reject(new Error(`HTTP ${response.statusCode}`));
          }
        });
      }
    );

    request.on("error", reject);
    request.on("timeout", () => {
      request.destroy();
      reject(new Error("Request timeout"));
    });
  });
}

// Extract JSON-LD structured data
function extractJsonLd(html: string): JsonLdProduct | null {
  const scripts = html.match(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  );
  if (!scripts) return null;

  for (const script of scripts) {
    const jsonMatch = script.match(
      /<script[^>]*>([\s\S]*?)<\/script>/i
    );
    if (jsonMatch) {
      try {
        const json = JSON.parse(jsonMatch[1]);
        if (json["@type"] === "Product" || (Array.isArray(json["@type"]) && json["@type"].includes("Product"))) {
          return json;
        }
        // Check if it's a graph with products
        if (json["@graph"]) {
          const product = json["@graph"].find(
            (item: any) =>
              item["@type"] === "Product" ||
              (Array.isArray(item["@type"]) && item["@type"].includes("Product"))
          );
          if (product) return product;
        }
      } catch {
        // Continue to next script tag
      }
    }
  }
  return null;
}

// Extract OpenGraph metadata
function extractOpenGraph(html: string): Record<string, string> {
  const og: Record<string, string> = {};
  const ogMatches = html.match(/<meta\s+property=["']og:([^"']+)["']\s+content=["']([^"']+)["']/gi);
  if (ogMatches) {
    ogMatches.forEach((match) => {
      const propMatch = match.match(/property=["']og:([^"']+)["']/);
      const contentMatch = match.match(/content=["']([^"']+)["']/);
      if (propMatch && contentMatch) {
        og[propMatch[1].toLowerCase()] = contentMatch[1];
      }
    });
  }
  return og;
}

// Fallback DOM parsing for title and basic price info
function extractDomMetadata(html: string): { title: string; price: string | null } {
  const $ = load(html);
  const title = $("title").text().trim() || $("h1").first().text().trim() || "";
  const priceText = $("[class*='price'], [id*='price']").first().text().trim() || null;
  return { title, price: priceText };
}

export async function parseUrl(url: string): Promise<ParsedMetadata> {
  try {
    const html = await fetchUrl(url);

    // 1. Try JSON-LD first
    const jsonLd = extractJsonLd(html);
    if (jsonLd) {
      const title =
        (typeof jsonLd.name === "string" ? jsonLd.name : null) ||
        extractDomMetadata(html).title;
      const brand =
        typeof jsonLd.brand === "string"
          ? jsonLd.brand
          : typeof jsonLd.brand === "object" && jsonLd.brand?.name
          ? jsonLd.brand.name
          : null;
      const model = jsonLd.model || null;
      const gtin = jsonLd.gtin || jsonLd.gtin13 || jsonLd.gtin12 || jsonLd.gtin14 || null;
      const mpn = jsonLd.mpn || null;
      const image = Array.isArray(jsonLd.image)
        ? jsonLd.image[0]
        : jsonLd.image || null;
      const hasOffers = !!(jsonLd.offers && jsonLd.offers.length > 0);

      return {
        title,
        brand,
        model,
        gtin,
        mpn,
        image,
        hasManufacturerOffers: hasOffers,
      };
    }

    // 2. Try OpenGraph
    const og = extractOpenGraph(html);
    const domData = extractDomMetadata(html);
    return {
      title: og["title"] || domData.title,
      brand: null,
      model: null,
      gtin: null,
      mpn: null,
      image: og["image"] || null,
      hasManufacturerOffers: false,
    };
  } catch (error) {
    throw new Error(`Failed to parse URL: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}
