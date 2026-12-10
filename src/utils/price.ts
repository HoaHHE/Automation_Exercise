/**
 * Converts a site's price string (e.g., "Rs. 500", "Rs. 1,299") into a number.
 * Extracts only the numeric value (removing the "Rs." prefix and any thousands separators).
 * Throws an explicit error if parsing fails, ensuring tests fail at the correct point rather than resulting in a comparison with NaN.
 */
export function parsePrice(text: string): number {
  const match = text.match(/\d[\d,]*(?:\.\d+)?/);
  if (!match) {
    throw new Error(`Cannot parse price from text: "${text}"`);
  }
  return Number(match[0].replace(/,/g, ''));
}
