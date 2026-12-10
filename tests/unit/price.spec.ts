import { test, expect } from '@playwright/test';
import { parsePrice } from '@utils/price';

// Pure logic tests: no browser is opened, so they run in a few milliseconds.
// They protect parsePrice, which is used by every price assertion in the cart tests.
test.describe('parsePrice helper', () => {
  test('UNIT-01: parses plain and formatted prices', { tag: '@unit' }, () => {
    // Precondition: none (pure function, no site or account needed)

    expect(parsePrice('Rs. 500')).toBe(500);
    expect(parsePrice('Rs. 1,299')).toBe(1299);
    expect(parsePrice('  Rs. 1000  ')).toBe(1000);
  });

  test('UNIT-02: throws a clear error for text without digits', { tag: '@unit' }, () => {
    // Precondition: none
    expect(() => parsePrice('free')).toThrow(/Cannot parse price/);
  });
});
