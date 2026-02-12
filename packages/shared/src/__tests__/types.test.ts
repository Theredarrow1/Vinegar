import { describe, it, expect } from 'vitest';
import { OfferSchema, ProductSchema, ResolveRequestSchema, ResolveResponseSchema } from '../types';

describe('Zod Schemas', () => {
  describe('OfferSchema', () => {
    it('should validate a correct offer object', () => {
      const offer = {
        retailer: 'Amazon',
        retailerUrl: 'https://amazon.com/product',
        price: 99.99,
        currency: 'USD',
        shipping: 5.0,
        total: 104.99,
        availability: 'In Stock',
        confidence: 'exact' as const,
        evidence: {
          matchedOn: ['gtin'],
        },
      };
      const result = OfferSchema.safeParse(offer);
      expect(result.success).toBe(true);
    });

    it('should accept null values for optional fields', () => {
      const offer = {
        retailer: 'eBay',
        retailerUrl: 'https://ebay.com/product',
        price: 99.99,
        currency: null,
        shipping: null,
        total: 99.99,
        availability: null,
        confidence: 'possible' as const,
        evidence: {
          matchedOn: ['title'],
        },
      };
      const result = OfferSchema.safeParse(offer);
      expect(result.success).toBe(true);
    });

    it('should reject invalid confidence value', () => {
      const offer = {
        retailer: 'Store',
        retailerUrl: 'https://example.com/product',
        price: 100,
        currency: 'USD',
        shipping: 0,
        total: 100,
        availability: 'In Stock',
        confidence: 'invalid' as any,
        evidence: {
          matchedOn: [],
        },
      };
      const result = OfferSchema.safeParse(offer);
      expect(result.success).toBe(false);
    });

    it('should reject invalid URL', () => {
      const offer = {
        retailer: 'Store',
        retailerUrl: 'not-a-url',
        price: 100,
        currency: 'USD',
        shipping: 0,
        total: 100,
        availability: 'In Stock',
        confidence: 'exact' as const,
        evidence: {
          matchedOn: [],
        },
      };
      const result = OfferSchema.safeParse(offer);
      expect(result.success).toBe(false);
    });
  });

  describe('ProductSchema', () => {
    it('should validate a correct product object', () => {
      const product = {
        title: 'Sony WH-1000XM5 Headphones',
        brand: 'Sony',
        model: 'WH-1000XM5',
        gtin: '012345678905',
        mpn: 'WH-1000XM5',
        image: 'https://example.com/image.jpg',
      };
      const result = ProductSchema.safeParse(product);
      expect(result.success).toBe(true);
    });

    it('should accept null values for optional fields', () => {
      const product = {
        title: 'Some Product',
        brand: null,
        model: null,
        gtin: null,
        mpn: null,
        image: null,
      };
      const result = ProductSchema.safeParse(product);
      expect(result.success).toBe(true);
    });

    it('should require title field', () => {
      const product = {
        brand: 'Sony',
        model: 'WH-1000XM5',
        gtin: null,
        mpn: null,
        image: null,
      };
      const result = ProductSchema.safeParse(product);
      expect(result.success).toBe(false);
    });
  });

  describe('ResolveRequestSchema', () => {
    it('should validate a correct resolve request', () => {
      const request = {
        url: 'https://amazon.com/dp/B09DGKLM7H',
      };
      const result = ResolveRequestSchema.safeParse(request);
      expect(result.success).toBe(true);
    });

    it('should reject invalid URL', () => {
      const request = {
        url: 'not-a-url',
      };
      const result = ResolveRequestSchema.safeParse(request);
      expect(result.success).toBe(false);
    });
  });

  describe('ResolveResponseSchema', () => {
    it('should validate a correct resolve response', () => {
      const response = {
        inputUrl: 'https://amazon.com/dp/B09DGKLM7H',
        product: {
          title: 'Sony Headphones',
          brand: 'Sony',
          model: 'WH-1000XM5',
          gtin: '012345678905',
          mpn: 'WH-1000XM5',
          image: 'https://example.com/image.jpg',
        },
        matches: {
          exact: [
            {
              retailer: 'Best Buy',
              retailerUrl: 'https://bestbuy.com/product',
              price: 349.99,
              currency: 'USD',
              shipping: 0,
              total: 349.99,
              availability: 'In Stock',
              confidence: 'exact' as const,
              evidence: {
                matchedOn: ['gtin'],
              },
            },
          ],
          possible: [],
        },
        notes: [],
      };
      const result = ResolveResponseSchema.safeParse(response);
      expect(result.success).toBe(true);
    });

    it('should accept empty matches', () => {
      const response = {
        inputUrl: 'https://example.com/product',
        product: {
          title: 'Product',
          brand: null,
          model: null,
          gtin: null,
          mpn: null,
          image: null,
        },
        matches: {
          exact: [],
          possible: [],
        },
        notes: ['No offers found'],
      };
      const result = ResolveResponseSchema.safeParse(response);
      expect(result.success).toBe(true);
    });
  });
});
