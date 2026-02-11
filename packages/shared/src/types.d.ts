import { z } from "zod";
export declare const OfferSchema: z.ZodObject<{
    retailer: z.ZodString;
    retailerUrl: z.ZodString;
    price: z.ZodNullable<z.ZodNumber>;
    currency: z.ZodNullable<z.ZodString>;
    shipping: z.ZodNullable<z.ZodNumber>;
    total: z.ZodNullable<z.ZodNumber>;
    availability: z.ZodNullable<z.ZodString>;
    confidence: z.ZodEnum<["exact", "possible"]>;
    evidence: z.ZodObject<{
        matchedOn: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        matchedOn: string[];
    }, {
        matchedOn: string[];
    }>;
}, "strip", z.ZodTypeAny, {
    retailer: string;
    retailerUrl: string;
    price: number | null;
    currency: string | null;
    shipping: number | null;
    total: number | null;
    availability: string | null;
    confidence: "exact" | "possible";
    evidence: {
        matchedOn: string[];
    };
}, {
    retailer: string;
    retailerUrl: string;
    price: number | null;
    currency: string | null;
    shipping: number | null;
    total: number | null;
    availability: string | null;
    confidence: "exact" | "possible";
    evidence: {
        matchedOn: string[];
    };
}>;
export type Offer = z.infer<typeof OfferSchema>;
export declare const ProductSchema: z.ZodObject<{
    title: z.ZodString;
    brand: z.ZodNullable<z.ZodString>;
    model: z.ZodNullable<z.ZodString>;
    gtin: z.ZodNullable<z.ZodString>;
    mpn: z.ZodNullable<z.ZodString>;
    image: z.ZodNullable<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    title: string;
    brand: string | null;
    model: string | null;
    gtin: string | null;
    mpn: string | null;
    image: string | null;
}, {
    title: string;
    brand: string | null;
    model: string | null;
    gtin: string | null;
    mpn: string | null;
    image: string | null;
}>;
export type Product = z.infer<typeof ProductSchema>;
export declare const ResolveRequestSchema: z.ZodObject<{
    url: z.ZodString;
}, "strip", z.ZodTypeAny, {
    url: string;
}, {
    url: string;
}>;
export type ResolveRequest = z.infer<typeof ResolveRequestSchema>;
export declare const ResolveResponseSchema: z.ZodObject<{
    inputUrl: z.ZodString;
    product: z.ZodObject<{
        title: z.ZodString;
        brand: z.ZodNullable<z.ZodString>;
        model: z.ZodNullable<z.ZodString>;
        gtin: z.ZodNullable<z.ZodString>;
        mpn: z.ZodNullable<z.ZodString>;
        image: z.ZodNullable<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        title: string;
        brand: string | null;
        model: string | null;
        gtin: string | null;
        mpn: string | null;
        image: string | null;
    }, {
        title: string;
        brand: string | null;
        model: string | null;
        gtin: string | null;
        mpn: string | null;
        image: string | null;
    }>;
    matches: z.ZodObject<{
        exact: z.ZodArray<z.ZodObject<{
            retailer: z.ZodString;
            retailerUrl: z.ZodString;
            price: z.ZodNullable<z.ZodNumber>;
            currency: z.ZodNullable<z.ZodString>;
            shipping: z.ZodNullable<z.ZodNumber>;
            total: z.ZodNullable<z.ZodNumber>;
            availability: z.ZodNullable<z.ZodString>;
            confidence: z.ZodEnum<["exact", "possible"]>;
            evidence: z.ZodObject<{
                matchedOn: z.ZodArray<z.ZodString, "many">;
            }, "strip", z.ZodTypeAny, {
                matchedOn: string[];
            }, {
                matchedOn: string[];
            }>;
        }, "strip", z.ZodTypeAny, {
            retailer: string;
            retailerUrl: string;
            price: number | null;
            currency: string | null;
            shipping: number | null;
            total: number | null;
            availability: string | null;
            confidence: "exact" | "possible";
            evidence: {
                matchedOn: string[];
            };
        }, {
            retailer: string;
            retailerUrl: string;
            price: number | null;
            currency: string | null;
            shipping: number | null;
            total: number | null;
            availability: string | null;
            confidence: "exact" | "possible";
            evidence: {
                matchedOn: string[];
            };
        }>, "many">;
        possible: z.ZodArray<z.ZodObject<{
            retailer: z.ZodString;
            retailerUrl: z.ZodString;
            price: z.ZodNullable<z.ZodNumber>;
            currency: z.ZodNullable<z.ZodString>;
            shipping: z.ZodNullable<z.ZodNumber>;
            total: z.ZodNullable<z.ZodNumber>;
            availability: z.ZodNullable<z.ZodString>;
            confidence: z.ZodEnum<["exact", "possible"]>;
            evidence: z.ZodObject<{
                matchedOn: z.ZodArray<z.ZodString, "many">;
            }, "strip", z.ZodTypeAny, {
                matchedOn: string[];
            }, {
                matchedOn: string[];
            }>;
        }, "strip", z.ZodTypeAny, {
            retailer: string;
            retailerUrl: string;
            price: number | null;
            currency: string | null;
            shipping: number | null;
            total: number | null;
            availability: string | null;
            confidence: "exact" | "possible";
            evidence: {
                matchedOn: string[];
            };
        }, {
            retailer: string;
            retailerUrl: string;
            price: number | null;
            currency: string | null;
            shipping: number | null;
            total: number | null;
            availability: string | null;
            confidence: "exact" | "possible";
            evidence: {
                matchedOn: string[];
            };
        }>, "many">;
    }, "strip", z.ZodTypeAny, {
        exact: {
            retailer: string;
            retailerUrl: string;
            price: number | null;
            currency: string | null;
            shipping: number | null;
            total: number | null;
            availability: string | null;
            confidence: "exact" | "possible";
            evidence: {
                matchedOn: string[];
            };
        }[];
        possible: {
            retailer: string;
            retailerUrl: string;
            price: number | null;
            currency: string | null;
            shipping: number | null;
            total: number | null;
            availability: string | null;
            confidence: "exact" | "possible";
            evidence: {
                matchedOn: string[];
            };
        }[];
    }, {
        exact: {
            retailer: string;
            retailerUrl: string;
            price: number | null;
            currency: string | null;
            shipping: number | null;
            total: number | null;
            availability: string | null;
            confidence: "exact" | "possible";
            evidence: {
                matchedOn: string[];
            };
        }[];
        possible: {
            retailer: string;
            retailerUrl: string;
            price: number | null;
            currency: string | null;
            shipping: number | null;
            total: number | null;
            availability: string | null;
            confidence: "exact" | "possible";
            evidence: {
                matchedOn: string[];
            };
        }[];
    }>;
    notes: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    inputUrl: string;
    product: {
        title: string;
        brand: string | null;
        model: string | null;
        gtin: string | null;
        mpn: string | null;
        image: string | null;
    };
    matches: {
        exact: {
            retailer: string;
            retailerUrl: string;
            price: number | null;
            currency: string | null;
            shipping: number | null;
            total: number | null;
            availability: string | null;
            confidence: "exact" | "possible";
            evidence: {
                matchedOn: string[];
            };
        }[];
        possible: {
            retailer: string;
            retailerUrl: string;
            price: number | null;
            currency: string | null;
            shipping: number | null;
            total: number | null;
            availability: string | null;
            confidence: "exact" | "possible";
            evidence: {
                matchedOn: string[];
            };
        }[];
    };
    notes: string[];
}, {
    inputUrl: string;
    product: {
        title: string;
        brand: string | null;
        model: string | null;
        gtin: string | null;
        mpn: string | null;
        image: string | null;
    };
    matches: {
        exact: {
            retailer: string;
            retailerUrl: string;
            price: number | null;
            currency: string | null;
            shipping: number | null;
            total: number | null;
            availability: string | null;
            confidence: "exact" | "possible";
            evidence: {
                matchedOn: string[];
            };
        }[];
        possible: {
            retailer: string;
            retailerUrl: string;
            price: number | null;
            currency: string | null;
            shipping: number | null;
            total: number | null;
            availability: string | null;
            confidence: "exact" | "possible";
            evidence: {
                matchedOn: string[];
            };
        }[];
    };
    notes: string[];
}>;
export type ResolveResponse = z.infer<typeof ResolveResponseSchema>;
export interface RetailerMapping {
    id: string;
    name: string;
    domain: string;
    parentCompanyId?: string;
    isMarketplace: boolean;
}
export interface ParentCompanyMapping {
    id: string;
    name: string;
}
export interface CuratedMappings {
    retailers: RetailerMapping[];
    parentCompanies: ParentCompanyMapping[];
}
