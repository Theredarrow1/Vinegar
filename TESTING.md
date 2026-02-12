# Testing Guide for Vinegar

This document describes the comprehensive unit testing setup for the Vinegar project.

## Overview

The Vinegar project uses **Vitest** for all unit testing with cross-cutting support for:
- **Backend/API**: Node.js environment
- **Shared Package**: Utility and type validation
- **Frontend/Web**: React components with jsdom

## Testing Stack

- **Test Framework**: [Vitest](https://vitest.dev/) - Fast unit test framework
- **React Testing**: [@testing-library/react](https://testing-library.com/react) - User-centric component testing
- **Assertions**: Built-in Vitest assertions with @testing-library/jest-dom matchers
- **DOM**: jsdom for simulating browser environment in Node.js

## Running Tests

### Run all tests
```bash
pnpm test
```

### Run tests in watch mode
```bash
pnpm test:watch
```

### Run tests for specific package
```bash
cd packages/shared && pnpm test
cd apps/api && pnpm test
cd apps/web && pnpm test
```

### Run tests with coverage
```bash
pnpm test -- --coverage
```

## Project Structure

Test files are located in `__tests__` directories alongside source code:

```
apps/
  ├── api/
  │   └── src/
  │       ├── __tests__/
  │       │   ├── adapters.test.ts
  │       │   ├── rate-limiter.test.ts
  │       │   ├── parser.test.ts
  │       │   └── resolver.test.ts
  │       ├── adapters.ts
  │       ├── rate-limiter.ts
  │       ├── parser.ts
  │       └── resolver.ts
  └── web/
      └── src/
          ├── __tests__/
          │   ├── components.test.tsx
          │   └── test-utils.test.ts
          ├── components/
          │   ├── Filters.tsx
          │   ├── OfferCard.tsx
          │   ├── ProductForm.tsx
          │   └── Results.tsx
          └── app/
packages/
  └── shared/
      └── src/
          ├── __tests__/
          │   ├── types.test.ts
          │   └── utils.test.ts
          ├── types.ts
          └── utils.ts
```

## Test Suites

### 1. Shared Package Tests

#### `types.test.ts`
Tests for Zod schema validation:
- **OfferSchema**: Validates complete and partial offer objects
- **ProductSchema**: Validates product metadata
- **ResolveRequestSchema**: Validates API request format
- **ResolveResponseSchema**: Validates complete API responses

**Key Tests**:
- Valid object validation
- Null field handling
- Invalid data rejection
- URL validation

#### `utils.test.ts`
Tests for utility functions:
- **calculateTotal()**: Price + shipping calculations
- **isLocalAddress()**: SSRF protection for IP ranges
- **extractDomain()**: URL hostname extraction

**Key Tests**:
- Edge cases (zero values, negative shipping)
- IP range blocking (127.0.0.1, 192.168.x.x, 10.x.x.x, 172.16-31.x.x)
- IPv6 private ranges
- Public address allowance
- Domain extraction from various URL formats

### 2. API Package Tests

#### `rate-limiter.test.ts`
Tests for the `RateLimiter` class:
- Request allowance within limit
- Request blocking when limit exceeded
- Per-key rate limiting independence
- Time window reset
- Key cleanup and reset

**Key Tests**:
- Concurrent requests handling
- Fake timer advancement
- Custom window and max request configuration
- Edge cases (zero max requests)

#### `adapters.test.ts`
Tests for offer-finding adapters:

**ManufacturerWhereToBuyAdapter**:
- Resolution conditions (GTIN, MPN, manufacturer offers)
- Mock offer generation for known products
- Empty results for unknown products
- Evidence inclusion

**SearchEngineAdapter**:
- Always-resolvable nature
- Brand+model-based search
- Search URL generation
- Different confidence levels
- Missing brand/model handling

**Key Tests**:
- Adapter name and interface compliance
- Context-based resolution
- Offer structure validation
- Edge cases and error conditions

#### `parser.test.ts`
Tests for URL parsing and metadata extraction (structure provided):
- JSON-LD extraction
- OpenGraph fallback
- DOM parsing as last resort
- @graph structure handling
- String vs. object brand formats
- Image array handling
- GTIN variant priority

#### `resolver.test.ts`
Tests for the `ProductResolver` orchestration class:
- URL validation and SSRF protection
- Local address blocking (all ranges)
- Product metadata extraction
- Adapter orchestration
- Exact vs. possible match separation
- Note generation
- Error handling and resilience

**Key Tests**:
- Private IP blocking (127.0.0.1, 192.168.x.x, 10.x.x.x, 172.16-31.x.x)
- IPv6 private address blocking
- Valid URL acceptance
- Parser error propagation
- Adapter failure resilience
- Result structure compliance
- URL parameter and fragment handling

### 3. Web Package Tests

#### `components.test.tsx`
Tests for React components (using mock implementations):

**ProductForm**:
- Input field and button rendering
- Placeholder and label text
- Input type validation
- Form structure

**OfferCard**:
- Retailer name display
- Price rendering with formatting
- Availability status
- Clickable link with proper attributes
- Dynamic prop updates

**Filters**:
- Checkbox rendering
- Filter labels
- Filter change callbacks
- Multiple filter selection
- Independent filter state

**Results**:
- Exact matches section
- Possible matches section
- Match count display
- Empty state handling
- Dynamic list updates
- List item rendering

#### `test-utils.test.ts`
Test utilities and helpers:
- Mock data generators (offers, products)
- Assertion helpers
- Mock API response generation
- Async operation testing
- Timing measurements

**Key Tests**:
- Mock data generation and overrides
- Structure validation
- Total calculation validation
- URL format validation
- Error response generation
- Promise and async handling

## Writing Tests

### Basic Test Structure

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('Feature Name', () => {
  beforeEach(() => {
    // Setup before each test
  });

  it('should do something specific', () => {
    // Arrange
    const input = 'test';
    
    // Act
    const result = functionUnderTest(input);
    
    // Assert
    expect(result).toBe('expected');
  });
});
```

### Testing Best Practices

1. **Use descriptive test names**: `it('should return error for invalid URL', ...)`
2. **Follow AAA pattern**: Arrange, Act, Assert
3. **One assertion per concept**: Keep tests focused
4. **Use beforeEach for setup**: Avoid duplication
5. **Mock external dependencies**: Use `vi.mock()` or `vi.fn()`
6. **Test edge cases**: Null, empty, negative values
7. **Test error conditions**: What happens when things fail?

### Mocking Examples

```typescript
// Mock a module
vi.mock('../src/parser', () => ({
  parseUrl: vi.fn(),
}));

// Mock a function
const mockFunction = vi.fn().mockResolvedValue({ success: true });

// Test function calls
expect(mockFunction).toHaveBeenCalled();
expect(mockFunction).toHaveBeenCalledWith('expected-arg');
```

### React Component Testing

```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

it('should handle user input', async () => {
  const user = userEvent.setup();
  render(<MyComponent />);
  
  const input = screen.getByRole('textbox');
  await user.type(input, 'text');
  
  expect(input).toHaveValue('text');
});
```

## Test Coverage

Target coverage goals:
- **Shared package**: 100% (all types and utilities)
- **API package**: 90%+ (core logic and adapters)
- **Web package**: 80%+ (critical components)

To generate coverage report:
```bash
pnpm test -- --coverage
```

## CI/CD Integration

Tests run automatically on:
- Pre-commit hooks (recommended to set up)
- Pull requests
- Before deployment

To add pre-commit hooks:
```bash
npm install -D husky
npx husky install
npx husky add .husky/pre-commit "pnpm test"
```

## Common Issues and Solutions

### Issue: Tests timeout
**Solution**: Increase timeout in vitest.config.ts
```typescript
test: {
  testTimeout: 10000, // milliseconds
}
```

### Issue: Module not found in tests
**Solution**: Check tsconfig.json paths and module resolution
```typescript
vi.mock('path/to/module', () => ({
  // implementation
}));
```

### Issue: React component not rendering
**Solution**: Ensure jsdom environment is configured and imports are correct
```typescript
import { render } from '@testing-library/react';
import '@testing-library/jest-dom'; // In vitest.setup.ts
```

## Extending Tests

When adding new features:
1. Create `__tests__` directory if it doesn't exist
2. Create test file matching source: `feature.ts` → `feature.test.ts`
3. Write tests before or alongside implementation
4. Aim for >80% coverage on new code
5. Include edge cases and error scenarios

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library Documentation](https://testing-library.com/)
- [Jest Matchers](https://vitest.dev/api/expect.html) (Vitest compatible)
- [React Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

## Contributing Tests

When contributing:
1. Include tests with all features
2. Ensure tests pass locally: `pnpm test`
3. Maintain >80% coverage
4. Follow existing test patterns
5. Document complex test setup

---

**Last Updated**: February 2026
**Test Framework**: Vitest 1.0+
**Supported Node Version**: 18+
