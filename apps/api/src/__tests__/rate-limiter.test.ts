import { describe, it, expect, beforeEach, vi } from 'vitest';
import { RateLimiter } from '../rate-limiter';

describe('RateLimiter', () => {
  let limiter: RateLimiter;

  beforeEach(() => {
    limiter = new RateLimiter(1000, 3); // 3 requests per 1 second window
    vi.clearAllTimers();
  });

  it('should allow requests within the limit', () => {
    const key = 'user-1';
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(true);
  });

  it('should block requests exceeding the limit', () => {
    const key = 'user-1';
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(false); // 4th request should be blocked
  });

  it('should allow requests from different keys independently', () => {
    expect(limiter.isAllowed('user-1')).toBe(true);
    expect(limiter.isAllowed('user-1')).toBe(true);
    expect(limiter.isAllowed('user-1')).toBe(true);
    expect(limiter.isAllowed('user-1')).toBe(false);

    // user-2 should still have allowance
    expect(limiter.isAllowed('user-2')).toBe(true);
    expect(limiter.isAllowed('user-2')).toBe(true);
    expect(limiter.isAllowed('user-2')).toBe(true);
    expect(limiter.isAllowed('user-2')).toBe(false);
  });

  it('should reset the window after the specified time', () => {
    const key = 'user-1';
    
    // Exhaust the limit
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(false);

    // After 1001ms, the window should reset
    vi.useFakeTimers();
    vi.advanceTimersByTime(1001);
    
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(false);
    
    vi.useRealTimers();
  });

  it('should handle concurrent requests correctly with fake timers', () => {
    vi.useFakeTimers();
    const key = 'user-1';

    // First batch
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(true);
    
    // Advance time but still within window
    vi.advanceTimersByTime(500);
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(false);

    // Advance time beyond window
    vi.advanceTimersByTime(510);
    expect(limiter.isAllowed(key)).toBe(true);
    
    vi.useRealTimers();
  });

  it('should reset a specific key', () => {
    const key = 'user-1';
    
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(false);

    // Reset the key
    limiter.reset(key);

    // Should be allowed again
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(false);
  });

  it('should work with custom window and max requests', () => {
    const customLimiter = new RateLimiter(2000, 5); // 5 requests per 2 seconds

    const key = 'user-1';
    expect(customLimiter.isAllowed(key)).toBe(true);
    expect(customLimiter.isAllowed(key)).toBe(true);
    expect(customLimiter.isAllowed(key)).toBe(true);
    expect(customLimiter.isAllowed(key)).toBe(true);
    expect(customLimiter.isAllowed(key)).toBe(true);
    expect(customLimiter.isAllowed(key)).toBe(false);
  });

  it('should handle edge case of zero max requests', () => {
    const limiter = new RateLimiter(1000, 0);
    expect(limiter.isAllowed('user-1')).toBe(false);
  });

  it('should clean up old requests from the same key', () => {
    vi.useFakeTimers();
    const key = 'user-1';

    // Make 3 requests
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(true);
    expect(limiter.isAllowed(key)).toBe(true);

    // Advance time past the window
    vi.advanceTimersByTime(1001);

    // Make new request - old ones should be cleaned
    expect(limiter.isAllowed(key)).toBe(true);

    // And again
    vi.advanceTimersByTime(1001);
    expect(limiter.isAllowed(key)).toBe(true);

    vi.useRealTimers();
  });
});
