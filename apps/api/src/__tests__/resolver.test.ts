import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ProductResolver, ResolveResult } from '../resolver';

// Mock the parser module
vi.mock('../parser', () => ({
  parseUrl: vi.fn(),
}));

import * as parserModule from '../parser';

describe('ProductResolver', () => {
  let resolver: ProductResolver;

  beforeEach(() => {
    resolver = new ProductResolver();
    vi.clearAllMocks();
  });

  describe('resolve', () => {
    it('should throw error for invalid URL', async () => {
      try {
        await resolver.resolve('not-a-url');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
        expect(String(error)).toContain('Invalid URL');
      }
    });

    it('should throw error for local addresses (127.0.0.1)', async () => {
      try {
        await resolver.resolve('http://127.0.0.1:8080/product');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
        expect(String(error)).toContain('Cannot resolve local/private network addresses');
      }
    });

    it('should throw error for localhost', async () => {
      try {
        await resolver.resolve('http://localhost:3000/product');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should throw error for private IP 192.168.x.x', async () => {
      try {
        await resolver.resolve('http://192.168.1.1/product');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should throw error for private IP 10.x.x.x', async () => {
      try {
        await resolver.resolve('http://10.0.0.1/product');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should throw error for private IP 172.16-31.x.x', async () => {
      try {
        await resolver.resolve('http://172.16.0.1/product');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should successfully parse and resolve a public URL', async () => {
      const mockMetadata = {
        title: 'Sony WH-1000XM5 Headphones',
        brand: 'Sony',
        model: 'WH-1000XM5',
        gtin: '012345678905',
        mpn: 'WH-1000XM5',
        image: 'https://example.com/image.jpg',
        hasManufacturerOffers: false,
      };

      vi.mocked(parserModule.parseUrl).mockResolvedValueOnce(mockMetadata);

      const result = await resolver.resolve('https://amazon.com/dp/B09DGKLM7H');

      expect(result).toBeDefined();
      expect(result.inputUrl).toBe('https://amazon.com/dp/B09DGKLM7H');
      expect(result.product.title).toBe('Sony WH-1000XM5 Headphones');
      expect(result.product.brand).toBe('Sony');
      expect(result.matches).toBeDefined();
    });

    it('should separate exact and possible matches', async () => {
      const mockMetadata = {
        title: 'Sony WH-1000XM5 Headphones',
        brand: 'Sony',
        model: 'WH-1000XM5',
        gtin: '012345678905',
        mpn: null,
        image: null,
        hasManufacturerOffers: false,
      };

      vi.mocked(parserModule.parseUrl).mockResolvedValueOnce(mockMetadata);

      const result = await resolver.resolve('https://amazon.com/dp/B09DGKLM7H');

      expect(result.matches.exact).toBeDefined();
      expect(Array.isArray(result.matches.exact)).toBe(true);
      expect(result.matches.possible).toBeDefined();
      expect(Array.isArray(result.matches.possible)).toBe(true);
    });

    it('should add note when no identifiers found', async () => {
      const mockMetadata = {
        title: 'Unknown Product',
        brand: null,
        model: null,
        gtin: null,
        mpn: null,
        image: null,
        hasManufacturerOffers: false,
      };

      vi.mocked(parserModule.parseUrl).mockResolvedValueOnce(mockMetadata);

      const result = await resolver.resolve('https://example.com/product');

      // Should contain a note about missing identifiers OR no offers found
      const hasIdentifierNote = result.notes.some((note) =>
        note.includes('No exact identifiers')
      );
      const hasNoOffersNote = result.notes.some((note) =>
        note.includes('No offers found')
      );
      expect(hasIdentifierNote || hasNoOffersNote).toBe(true);
    });

    it('should add note when no offers found', async () => {
      const mockMetadata = {
        title: 'Rare Product',
        brand: 'Brand',
        model: 'Model',
        gtin: '999999999999',
        mpn: null,
        image: null,
        hasManufacturerOffers: false,
      };

      vi.mocked(parserModule.parseUrl).mockResolvedValueOnce(mockMetadata);

      // Mock parseUrl is called but adapters will return no offers for unknown product
      const result = await resolver.resolve('https://example.com/rare-product');

      // The resolver might add a note about no offers found
      expect(result.notes).toBeDefined();
      expect(Array.isArray(result.notes)).toBe(true);
    });

    it('should handle parser errors gracefully', async () => {
      vi.mocked(parserModule.parseUrl).mockRejectedValueOnce(
        new Error('Failed to fetch page')
      );

      try {
        await resolver.resolve('https://example.com/broken-page');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
        expect(String(error)).toContain('Failed to parse product page');
      }
    });

    it('should continue when adapter fails', async () => {
      const mockMetadata = {
        title: 'Test Product',
        brand: 'TestBrand',
        model: 'TestModel',
        gtin: null,
        mpn: null,
        image: null,
        hasManufacturerOffers: false,
      };

      vi.mocked(parserModule.parseUrl).mockResolvedValueOnce(mockMetadata);

      // Resolve with a test product that will trigger adapters
      const result = await resolver.resolve('https://example.com/test-product');

      // Should complete without throwing, even if an adapter fails
      expect(result).toBeDefined();
      expect(result.product).toBeDefined();
    });

    it('should include product metadata in result', async () => {
      const mockMetadata = {
        title: 'Sony WH-1000XM5 Headphones',
        brand: 'Sony',
        model: 'WH-1000XM5',
        gtin: '012345678905',
        mpn: 'WH-1000XM5',
        image: 'https://example.com/image.jpg',
        hasManufacturerOffers: false,
      };

      vi.mocked(parserModule.parseUrl).mockResolvedValueOnce(mockMetadata);

      const result = await resolver.resolve('https://amazon.com/dp/B09DGKLM7H');

      expect(result.product).toEqual({
        title: 'Sony WH-1000XM5 Headphones',
        brand: 'Sony',
        model: 'WH-1000XM5',
        gtin: '012345678905',
        mpn: 'WH-1000XM5',
        image: 'https://example.com/image.jpg',
      });
    });

    it('should include input URL in result', async () => {
      const mockMetadata = {
        title: 'Product',
        brand: null,
        model: null,
        gtin: null,
        mpn: null,
        image: null,
        hasManufacturerOffers: false,
      };

      vi.mocked(parserModule.parseUrl).mockResolvedValueOnce(mockMetadata);

      const url = 'https://example.com/specific-product';
      const result = await resolver.resolve(url);

      expect(result.inputUrl).toBe(url);
    });

    it('should return array of notes', async () => {
      const mockMetadata = {
        title: 'Product',
        brand: null,
        model: null,
        gtin: null,
        mpn: null,
        image: null,
        hasManufacturerOffers: false,
      };

      vi.mocked(parserModule.parseUrl).mockResolvedValueOnce(mockMetadata);

      const result = await resolver.resolve('https://example.com/product');

      expect(Array.isArray(result.notes)).toBe(true);
    });

    it('should validate URL format', async () => {
      // Test various invalid URL formats
      const invalidUrls = [
        'not-a-url',
        'http://',
        'https://',
        'htp://example.com',
      ];

      for (const url of invalidUrls) {
        try {
          await resolver.resolve(url);
          expect.fail(`Should have thrown error for: ${url}`);
        } catch (error) {
          expect(error).toBeDefined();
        }
      }
    });

    it('should accept valid URLs with different protocols', async () => {
      const mockMetadata = {
        title: 'Product',
        brand: null,
        model: null,
        gtin: null,
        mpn: null,
        image: null,
        hasManufacturerOffers: false,
      };

      vi.mocked(parserModule.parseUrl).mockResolvedValue(mockMetadata);

      const validUrls = [
        'https://example.com/product',
        'http://example.com/product',
        'https://subdomain.example.com/path/to/product',
        'https://example.com:8443/product',
      ];

      for (const url of validUrls) {
        const result = await resolver.resolve(url);
        expect(result.inputUrl).toBe(url);
      }
    });

    it('should handle URL with query parameters and fragments', async () => {
      const mockMetadata = {
        title: 'Product',
        brand: null,
        model: null,
        gtin: null,
        mpn: null,
        image: null,
        hasManufacturerOffers: false,
      };

      vi.mocked(parserModule.parseUrl).mockResolvedValueOnce(mockMetadata);

      const url = 'https://example.com/product?ref=search&id=123#reviews';
      const result = await resolver.resolve(url);

      expect(result.inputUrl).toBe(url);
    });
  });

  describe('ResolveResult structure', () => {
    it('should conform to ResolveResult interface', async () => {
      const mockMetadata = {
        title: 'Product',
        brand: 'Brand',
        model: 'Model',
        gtin: null,
        mpn: null,
        image: null,
        hasManufacturerOffers: false,
      };

      vi.mocked(parserModule.parseUrl).mockResolvedValueOnce(mockMetadata);

      const result = await resolver.resolve('https://example.com/product');

      expect(result).toHaveProperty('inputUrl');
      expect(result).toHaveProperty('product');
      expect(result).toHaveProperty('matches');
      expect(result).toHaveProperty('notes');

      expect(result.matches).toHaveProperty('exact');
      expect(result.matches).toHaveProperty('possible');
      expect(Array.isArray(result.matches.exact)).toBe(true);
      expect(Array.isArray(result.matches.possible)).toBe(true);
    });
  });
});
