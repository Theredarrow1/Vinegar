// Utility to calculate total price (price + shipping)
export function calculateTotal(
  price: number | null,
  shipping: number | null
): number | null {
  if (price === null) return null;
  if (shipping === null) return price;
  return price + shipping;
}

// SSRF protection: block local IP ranges
const LOCAL_IP_RANGES = [
  "127.0.0.1",
  "localhost",
  "0.0.0.0",
  "::1", // IPv6 loopback
  /^192\.168\./,
  /^10\./,
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
  /^f[cd][0-9a-f]{2}:/i, // IPv6 private fc00::/7
  /^fe[8-9a-b][0-9a-f]:/i, // IPv6 link-local
];

export function isLocalAddress(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return LOCAL_IP_RANGES.some((range) => {
    if (typeof range === "string") {
      return lower === range;
    }
    return range.test(lower);
  });
}

// Extract domain from URL
export function extractDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}
