import { z } from "zod";
export const OfferSchema = z.object({
    retailer: z.string(),
    retailerUrl: z.string().url(),
    price: z.number().nullable(),
    currency: z.string().nullable(),
    shipping: z.number().nullable(),
    total: z.number().nullable(),
    availability: z.string().nullable(),
    confidence: z.enum(["exact", "possible"]),
    evidence: z.object({
        matchedOn: z.array(z.string()),
    }),
});
export const ProductSchema = z.object({
    title: z.string(),
    brand: z.string().nullable(),
    model: z.string().nullable(),
    gtin: z.string().nullable(),
    mpn: z.string().nullable(),
    image: z.string().nullable(),
});
export const ResolveRequestSchema = z.object({
    url: z.string().url(),
});
export const ResolveResponseSchema = z.object({
    inputUrl: z.string(),
    product: ProductSchema,
    matches: z.object({
        exact: z.array(OfferSchema),
        possible: z.array(OfferSchema),
    }),
    notes: z.array(z.string()),
});
