# Vinegar - Product Comparison App

A monorepo containing a web app and Chrome extension that finds the same products at different retailers and compares prices.

## Overview

**Vinegar** helps you find products you're looking at on one retailer and compare prices from other stores. The MVP includes:

- **Web App**: Paste a product URL and see where else you can buy the same item
- **Chrome Extension**: Open a side panel in your browser to analyze the current page
- **Smart Matching**: Uses product identifiers (GTIN/MPN) for exact matches, falls back to brand+model for possible matches
- **Filters**: Avoid retailers and parent companies, hide marketplaces, sort by price
- **Privacy-First**: Only analyzes URLs you explicitly submit; no browsing history collection

## Project Structure

```
/vinegar
  /apps
    /web          Next.js frontend (Port 3000)
    /api          Fastify API server (Port 3001)
    /extension    Chrome extension (Manifest V3)
  /packages
    /shared       Shared TypeScript types, validation, utilities
  pnpm-workspace.yaml
  package.json
```

## Tech Stack

- **Monorepo**: pnpm workspaces
- **Backend**: Node.js + TypeScript + Fastify
- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS
- **Extension**: Manifest V3 with side panel
- **Database**: SQLite + Prisma (designed for easy migration to PostgreSQL)
- **Validation**: Zod schemas

## Prerequisites

- **Node.js** 18+ (LTS recommended)
- **pnpm** 8+ ([install](https://pnpm.io/installation))
- **Chrome** browser (for extension testing)

## Quick Start

### Automated Setup (Recommended)

```bash
cd path/to/vinegar  # Navigate to the Vinegar project directory
./start.sh
```

This script will:
- ✅ Check for Node.js & pnpm
- ✅ Set up `.env` files from templates
- ✅ Install dependencies
- ✅ Initialize SQLite database and seed retailers
- ✅ Build the Chrome extension
- ✅ Start all services (Web + API)
- ✅ Display usage links and instructions

The app will be available at:
- **Web**: http://localhost:3000
- **API**: http://localhost:3001

---

### Manual Setup

If you prefer to set up manually:

#### 1. Install Dependencies

```bash
cd path/to/vinegar  # Navigate to the Vinegar project directory
pnpm install
```

#### 2. Set Up Environment Files

```bash
# API server
cp apps/api/.env.example apps/api/.env.local
# Edit DATABASE_URL if needed (default: ./prisma/dev.db)
# Add SERPAPI_API_KEY and MANUFACTURER_WTB_PROVIDERS for live offer integrations

# Web app
cp apps/web/.env.example apps/web/.env.local
# Default API URL is http://localhost:3001
```

#### 3. Initialize Database

```bash
cd apps/api
pnpm prisma:push      # Create SQLite schema
pnpm prisma:seed      # Seed with retailers (Amazon, Walmart, Target, Best Buy, eBay, etc.)
```

#### 4. Build the Extension

```bash
cd apps/extension
pnpm build
```

#### 5. Run All Services

```bash
# From root directory - starts web (3000) and API (3001) in parallel
cd path/to/vinegar  # Navigate to the Vinegar project directory
pnpm dev

# Or run individually:
# cd apps/web && pnpm dev  (in another terminal)
# cd apps/api && pnpm dev   (in another terminal)
```

## Using the Web App

1. Navigate to http://localhost:3000
2. Paste a product URL (e.g., from Amazon, Best Buy, Walmart)
3. Click "Analyze" to see matches from other retailers
4. Use filters to hide retailers or remove marketplace results
5. Sort by total price or item price
6. Click on any offer to visit the retailer

## Using the Chrome Extension

### Load the Extension in Chrome

1. Go to `chrome://extensions/`
2. Enable **"Developer mode"** (top right)
3. Click **"Load unpacked"**
4. Select the `apps/extension` folder from your Vinegar project directory
5. The Vinegar icon appears in the toolbar

### Use the Side Panel

1. Visit any product page
2. Click the Vinegar icon to open the side panel
3. Click "Analyze this page" to see offers for the current product
4. Use filters and sorting in the side panel

**Note**: The extension currently points to `http://localhost:3001`. For production, update the `host_permissions` in `manifest.json`.

## How It Works

### Resolver Pipeline (API)

When you submit a URL, the API:

1. **Fetches the page** safely with a normal user-agent (not a bot)
2. **Parses structured data** (JSON-LD, OpenGraph, DOM) to extract:
   - Product title, brand, model
   - Identifiers: GTIN, MPN
   - Product image
3. **Runs adapters** to find offers:
   - **ManufacturerWhereToBuyAdapter**: Calls configured manufacturer "Where to Buy" APIs (by brand, with GTIN/MPN/title query params)
   - **SearchEngineAdapter**: Calls SerpAPI Google Shopping (`engine=google_shopping`) for real product search offers
4. **Separates results**:
   - **Exact matches**: Confirmed by GTIN/MPN
   - **Possible matches**: Based on title/brand similarity
5. **Returns**:
   - Product metadata
   - Offers with retailer, price, availability
   - Confidence level and matching evidence

### Security & Privacy

✅ **URL Handling**:
- Only processes URLs you explicitly submit (web) or when you explicitly click "Analyze" (extension)
- Short timeout (10 seconds) to prevent hanging fetches
- SSRF protection: blocks local/private IP ranges

✅ **No Browsing History**:
- Extension side panel does NOT collect browsing history
- Only reads the current tab URL when you click "Analyze"
- No persistent storage of URLs or offers

✅ **No Scraping**:
- Does not bypass bot protection or use aggressive scraping
- Parses only standard metadata (schema.org, OpenGraph, DOM)
- Falls back to visible page elements only

✅ **No Affiliate Links**:
- Returns direct retailer links without rewriting
- No commission tracking or affiliate network usage

✅ **Rate Limiting**:
- API enforces rate limits (30 requests/minute per IP) to prevent abuse

### Curated Retailer Mapping

The database includes a curated list of retailers and parent companies:
- **Retailers**: Amazon, Walmart, Target, Best Buy, eBay, Costco, Newegg, etc.
- **Parent Companies**: Links retailers to their parent corporations for "avoid parent company" filtering
- **Marketplace Flag**: Marks Amazon, eBay, Newegg as marketplaces for filtering

Edit `apps/api/prisma/seed.ts` to add more retailers.

## Building

```bash
# Type-check all packages
pnpm type-check

# Lint (via Next.js linter)
pnpm lint

# Build all packages
pnpm build

# Extension build (TypeScript only)
cd apps/extension && pnpm build
```

## Development Notes

### Adding a New Adapter

Create a new class implementing `OfferAdapter` in `apps/api/src/adapters.ts`:

```typescript
export class MyAdapter implements OfferAdapter {
  name = "MyAdapter";

  canResolve(context: ResolverContext): boolean {
    return true; // Always applies, or add conditions
  }

  async findOffers(context: ResolverContext): Promise<Offer[]> {
    // Call your API, parse responses
    return offers;
  }
}
```

Register it in `ProductResolver` class in `apps/api/src/resolver.ts`.

### Next Steps & TODOs

**Phase 2 - Real Integrations** (`TODO` markers in code):

1. **Enhance Live Integrations**:
   - Add support for additional shopping search providers beyond SerpAPI
   - Add more manufacturer endpoint mappings and response adapters
   - Add retries/backoff and provider-specific rate-limit handling

2. **Enhance Matching**:
   - Implement fuzzy string matching for brand+model
   - Add weight scoring for confidence levels
   - Handle brand name variations (e.g., "Samsung" vs "SAMSUNG")

3. **Expand Data**:
   - Add more retailers to the curated mapping
   - Include import duties/tax for international comparison

4. **Improve Performance**:
   - Implement caching (Redis)
   - Add offer result DB to avoid re-querying unchanged links

5. **Analytics** (Privacy-Compliant):
   - Track API performance (no PII)
   - Monitor adapter success rates
   - Understand which products users compare

6. **Extension Enhancements**:
   - Add product image display in side panel
   - Click-to-compare for multiple links at once
   - Save favorite retailers

7. **Production Readiness**:
   - Migrate SQLite to PostgreSQL
   - Deploy API (AWS, Vercel, Render, etc.)
   - Deploy web (Vercel, Netlify, etc.)
   - Submit extension to Chrome Web Store
   - Add OAuth / authentication if storing user preferences
   - Implement proper logging and error monitoring

8. **Chrome Web Store Compliance**:
   - Clarify privacy policy in extension description
   - Add explicit disclosure: "No personal data or browsing history collected"
   - Document any third-party APIs used
   - Get approval for host permissions

## Database

### Schema

- **ParentCompany**: ID, name
- **Retailer**: ID, name, domain, parentCompanyId (nullable), isMarketplace boolean

### Migrations

```bash
cd apps/api

# Create a new migration after schema changes
pnpm prisma migrate dev --name brief_description

# Check database state
pnpm prisma studio
```

## Troubleshooting

### Extension not loading?
- Check that you have "Developer mode" enabled on `chrome://extensions/`
- Ensure `apps/extension/dist/manifest.json` exists (run `pnpm build` in extension folder)
- Try reloading the extension

### API port already in use?
- Change `PORT` in `apps/api/.env.local`
- Update `NEXT_PUBLIC_API_URL` in `apps/web/.env.local` to match

### Database errors in seeding?
- Delete `apps/api/prisma/dev.db` and retry
- Ensure Prisma migration is applied: `pnpm prisma:push`

## Contributing

When making changes:

1. Run type-checking: `pnpm type-check`
2. Test your changes against both web and extension
3. Keep API responses aligned with shared types
4. Update `TODO` comments as you implement features

## Attribution

✨ **Vinegar** – *Name courtesy of [Luke Lafreniere](https://www.lttstore.com/) from Linus Tech Tips*

👨‍💻 **Created by Jacob Mathews**

---

## License

MIT License

Copyright (c) 2026 Jacob Mathews

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

**Built with ❤️ for transparent product comparison.**
