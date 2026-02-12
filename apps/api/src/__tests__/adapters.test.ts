import { describe, it, expect } from 'vitest';
import {
  ManufacturerWhereToBuyAdapter,
  SearchEngineAdapter,
  ResolverContext,
} from '../adapters';

describe('Adapters', () => {
  describe('ManufacturerWhereToBuyAdapter', () => {
    const adapter = new ManufacturerWhereToBuyAdapter();

    it('should have correct name', () => {
      expect(adapter.name).toBe('ManufacturerWhereToBuy');
    });

    it('should resolve when context has GTIN', () => {
      const context: ResolverContext = {
        title: 'Test Product',
        brand: 'Sony',
        model: 'WH-1000XM5',
        gtin: '012345678905',
        mpn: null,
        image: null,
        sourceUrl: 'https://example.com/product',
        hasManufacturerOffers: false,
      };
      expect(adapter.canResolve(context)).toBe(true);
    });

    it('should resolve when context has MPN', () => {
      const context: ResolverContext = {
        title: 'Test Product',
        brand: 'Sony',
        model: 'WH-1000XM5',
        gtin: null,
        mpn: 'WH-1000XM5',
        image: null,
        sourceUrl: 'https://example.com/product',
        hasManufacturerOffers: true,
      };
      expect(adapter.canResolve(context)).toBe(true);
    });

    it('should resolve when hasManufacturerOffers is true', () => {
      const context: ResolverContext = {
        title: 'Test Product',
        brand: 'Sony',
        model: 'WH-1000XM5',
        gtin: null,
        mpn: null,
        image: null,
        sourceUrl: 'https://example.com/product',
        hasManufacturerOffers: true,
      };
      expect(adapter.canResolve(context)).toBe(true);
    });

    it('should not resolve without identifiers', () => {
      const context: ResolverContext = {
        title: 'Test Product',
        brand: 'Sony',
        model: 'WH-1000XM5',
        gtin: null,
        mpn: null,
        image: null,
        sourceUrl: 'https://example.com/product',
        hasManufacturerOffers: false,
      };
      expect(adapter.canResolve(context)).toBe(false);
    });

    it('should return mocked offers for test product with GTIN', async () => {
      const context: ResolverContext = {
        title: 'Test Product',
        brand: 'Sony',
        model: 'WH-1000XM5',
        gtin: '012345678905',
        mpn: null,
        image: null,
        sourceUrl: 'https://example.com/product',
        hasManufacturerOffers: false,
      };
      const offers = await adapter.findOffers(context);

      expect(offers).toHaveLength(2);
      expect(offers[0].retailer).toBe('Best Buy');
      expect(offers[0].price).toBe(249.99);
      expect(offers[0].confidence).toBe('exact');
      expect(offers[1].retailer).toBe('Walmart');
      expect(offers[1].price).toBe(239.99);
    });

    it('should return empty offers for unknown product', async () => {
      const context: ResolverContext = {
        title: 'Unknown Product',
        brand: 'Unknown',
        model: 'XYZ',
        gtin: '999999999999',
        mpn: null,
        image: null,
        sourceUrl: 'https://example.com/product',
        hasManufacturerOffers: false,
      };
      const offers = await adapter.findOffers(context);
      expect(offers).toEqual([]);
    });

    it('should return mocked offers for product with Test Product in title', async () => {
      const context: ResolverContext = {
        title: 'Test Product Amazing',
        brand: 'Sony',
        model: 'WH-1000XM5',
        gtin: null,
        mpn: null,
        image: null,
        sourceUrl: 'https://example.com/product',
        hasManufacturerOffers: false,
      };
      const offers = await adapter.findOffers(context);

      expect(offers).toHaveLength(2);
      expect(offers[0].retailer).toBe('Best Buy');
    });
  });

  describe('SearchEngineAdapter', () => {
    const adapter = new SearchEngineAdapter();

    it('should have correct name', () => {
      expect(adapter.name).toBe('SearchEngine');
    });

    it('should always be able to resolve', () => {
      const context: ResolverContext = {
        title: 'Any Product',
        brand: null,
        model: null,
        gtin: null,
        mpn: null,
        image: null,
        sourceUrl: 'https://example.com/product',
        hasManufacturerOffers: false,
      };
      expect(adapter.canResolve(context)).toBe(true);
    });

    it('should return mocked offers when brand and model are available', async () => {
      const context: ResolverContext = {
        title: 'Sony WH-1000XM5 Headphones',
        brand: 'Sony',
        model: 'WH-1000XM5',
        gtin: null,
        mpn: null,
        image: null,
        sourceUrl: 'https://example.com/product',
        hasManufacturerOffers: false,
      };
      const offers = await adapter.findOffers(context);

      expect(offers).toHaveLength(2);
      expect(offers[0].retailer).toBe('Amazon');
      expect(offers[0].confidence).toBe('possible');
      expect(offers[1].retailer).toBe('eBay');
      expect(offers[1].confidence).toBe('possible');
    });

    it('should include evidence for matched offers', async () => {
      const context: ResolverContext = {
        title: 'Sony Product',
        brand: 'Sony',
        model: 'XYZ123',
        gtin: null,
        mpn: null,
        image: null,
        sourceUrl: 'https://example.com/product',
        hasManufacturerOffers: false,
      };
      const offers = await adapter.findOffers(context);

      expect(offers[0].evidence).toBeDefined();
      expect(offers[0].evidence.matchedOn).toContain('brand+model+title');
      expect(offers[1].evidence.matchedOn).toContain('title+brand');
    });

    it('should return empty offers if brand is missing', async () => {
      const context: ResolverContext = {
        title: 'Some Product',
        brand: null,
        model: 'XYZ123',
        gtin: null,
        mpn: null,
        image: null,
        sourceUrl: 'https://example.com/product',
        hasManufacturerOffers: false,
      };
      const offers = await adapter.findOffers(context);
      expect(offers).toEqual([]);
    });

    it('should return empty offers if model is missing', async () => {
      const context: ResolverContext = {
        title: 'Some Product',
        brand: 'Sony',
        model: null,
        gtin: null,
        mpn: null,
        image: null,
        sourceUrl: 'https://example.com/product',
        hasManufacturerOffers: false,
      };
      const offers = await adapter.findOffers(context);
      expect(offers).toEqual([]);
    });

    it('should generate search URLs correctly', async () => {
      const context: ResolverContext = {
        title: 'Sony WH-1000XM5 Headphones',
        brand: 'Sony',
        model: 'WH-1000XM5',
        gtin: null,
        mpn: null,
        image: null,
        sourceUrl: 'https://example.com/product',
        hasManufacturerOffers: false,
      };
      const offers = await adapter.findOffers(context);

      const amazonOffer = offers[0];
      expect(amazonOffer.retailerUrl).toContain('amazon.com/s?k=');
      expect(amazonOffer.retailerUrl).toContain(encodeURIComponent('Sony WH-1000XM5 Headphones'));

      const ebayOffer = offers[1];
      expect(ebayOffer.retailerUrl).toContain('ebay.com/sch/i.html?_nkw=');
      expect(ebayOffer.retailerUrl).toContain(encodeURIComponent('Sony WH-1000XM5 Headphones'));
    });

    it('should have correct price and availability', async () => {
      const context: ResolverContext = {
        title: 'Test Product',
        brand: 'TestBrand',
        model: 'Model123',
        gtin: null,
        mpn: null,
        image: null,
        sourceUrl: 'https://example.com/product',
        hasManufacturerOffers: false,
      };
      const offers = await adapter.findOffers(context);

      expect(offers[0].price).toBe(259.99);
      expect(offers[0].availability).toBe('In Stock');
      expect(offers[1].price).toBe(229.99);
    });
  });
});
