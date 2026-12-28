import { describe, expect, it } from 'vitest';
import { rectangleArea, rectangularVolume } from '../../src/lib/formulas/geometry';

describe('rectangleArea', () => {
  it('multiplies length by width', () => expect(rectangleArea(12, 10)).toBe(120));
  it('handles decimals', () => expect(rectangleArea(2.5, 4.2)).toBeCloseTo(10.5, 10));
  it('returns 0 when a side is 0', () => expect(rectangleArea(0, 10)).toBe(0));
  it('handles very large values', () => expect(rectangleArea(1e6, 1e6)).toBe(1e12));
  it('rejects negative and non-finite input', () => {
    expect(() => rectangleArea(-1, 2)).toThrow(RangeError);
    expect(() => rectangleArea(1, Number.NaN)).toThrow(RangeError);
  });
});

describe('rectangularVolume', () => {
  it('multiplies length, width and depth', () => expect(rectangularVolume(10, 10, 1 / 3)).toBeCloseTo(33.3333, 4));
  it('rejects a negative depth', () => expect(() => rectangularVolume(1, 1, -1)).toThrow(RangeError));
});
