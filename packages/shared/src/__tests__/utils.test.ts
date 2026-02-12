import { describe, it, expect } from 'vitest';
import {
  calculateTotal,
  isLocalAddress,
  extractDomain,
} from '../utils';

describe('Utility Functions', () => {
  describe('calculateTotal', () => {
    it('should add price and shipping when both are present', () => {
      const result = calculateTotal(99.99, 5.0);
      expect(result).toBe(104.99);
    });

    it('should return price when shipping is null', () => {
      const result = calculateTotal(99.99, null);
      expect(result).toBe(99.99);
    });

    it('should return null when price is null', () => {
      const result = calculateTotal(null, 5.0);
      expect(result).toBeNull();
    });

    it('should handle zero values', () => {
      const result = calculateTotal(100, 0);
      expect(result).toBe(100);
    });

    it('should handle negative shipping (discount)', () => {
      const result = calculateTotal(100, -10);
      expect(result).toBe(90);
    });
  });

  describe('isLocalAddress', () => {
    it('should block 127.0.0.1 (localhost)', () => {
      expect(isLocalAddress('127.0.0.1')).toBe(true);
    });

    it('should block localhost hostname', () => {
      expect(isLocalAddress('localhost')).toBe(true);
    });

    it('should block 0.0.0.0', () => {
      expect(isLocalAddress('0.0.0.0')).toBe(true);
    });

    it('should block IPv6 loopback ::1', () => {
      expect(isLocalAddress('::1')).toBe(true);
    });

    it('should block 192.168.x.x range', () => {
      expect(isLocalAddress('192.168.1.1')).toBe(true);
      expect(isLocalAddress('192.168.254.254')).toBe(true);
    });

    it('should block 10.x.x.x range', () => {
      expect(isLocalAddress('10.0.0.1')).toBe(true);
      expect(isLocalAddress('10.255.255.255')).toBe(true);
    });

    it('should block 172.16.x.x - 172.31.x.x range', () => {
      expect(isLocalAddress('172.16.0.1')).toBe(true);
      expect(isLocalAddress('172.31.255.255')).toBe(true);
    });

    it('should not block 172.15.x.x', () => {
      expect(isLocalAddress('172.15.0.1')).toBe(false);
    });

    it('should not block 172.32.x.x', () => {
      expect(isLocalAddress('172.32.0.1')).toBe(false);
    });

    it('should block IPv6 private fc00::/7', () => {
      // Block fc00 range (IPv6 unique-local)
      expect(isLocalAddress('fc00::1')).toBe(true);
    });

    it('should block IPv6 link-local fe80::/10', () => {
      expect(isLocalAddress('fe80::1')).toBe(true);
      expect(isLocalAddress('feb0::1')).toBe(true);
    });

    it('should allow public addresses', () => {
      expect(isLocalAddress('8.8.8.8')).toBe(false);
      expect(isLocalAddress('1.1.1.1')).toBe(false);
      expect(isLocalAddress('example.com')).toBe(false);
      expect(isLocalAddress('google.com')).toBe(false);
    });

    it('should be case insensitive', () => {
      expect(isLocalAddress('LOCALHOST')).toBe(true);
      expect(isLocalAddress('LocalHost')).toBe(true);
      expect(isLocalAddress('192.168.1.1')).toBe(true);
    });
  });

  describe('extractDomain', () => {
    it('should extract domain from HTTP URL', () => {
      expect(extractDomain('http://example.com/path')).toBe('example.com');
    });

    it('should extract domain from HTTPS URL', () => {
      expect(extractDomain('https://amazon.com/dp/123')).toBe('amazon.com');
    });

    it('should extract domain from URL with port', () => {
      expect(extractDomain('https://localhost:3000/api')).toBe('localhost');
    });

    it('should extract subdomain', () => {
      expect(extractDomain('https://www.amazon.com/product')).toBe('www.amazon.com');
    });

    it('should handle URLs with query parameters', () => {
      expect(extractDomain('https://example.com/path?query=value')).toBe('example.com');
    });

    it('should handle URLs with fragments', () => {
      expect(extractDomain('https://example.com/path#section')).toBe('example.com');
    });

    it('should return empty string for invalid URL', () => {
      expect(extractDomain('not-a-url')).toBe('');
      expect(extractDomain('just text')).toBe('');
    });

    it('should handle IPv4 addresses', () => {
      expect(extractDomain('http://192.168.1.1:8080')).toBe('192.168.1.1');
    });

    it('should handle IPv6 addresses', () => {
      expect(extractDomain('http://[::1]:3000')).toBe('[::1]');
    });
  });
});
