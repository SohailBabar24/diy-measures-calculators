import { describe, expect, it } from 'vitest';
import {
  CUBIC_FEET_PER_CUBIC_YARD,
  METERS_PER_FOOT,
  cubicFeetToCubicYards,
  cubicYardsToCubicMeters,
  feetToMeters,
  inchesToFeet,
  metersToFeet,
  roundTo,
  unitsNeeded,
  withWaste,
} from '../../src/lib/units';

describe('length conversions', () => {
  it('uses the exact international foot (0.3048 m)', () => {
    expect(METERS_PER_FOOT).toBe(0.3048);
    expect(feetToMeters(10)).toBeCloseTo(3.048, 10);
  });

  it('round-trips feet and metres', () => {
    expect(metersToFeet(feetToMeters(12.5))).toBeCloseTo(12.5, 10);
  });

  it('converts inches to feet, including fractions', () => {
    expect(inchesToFeet(4)).toBeCloseTo(1 / 3, 10);
    expect(inchesToFeet(0)).toBe(0);
  });
});

describe('volume conversions', () => {
  it('has 27 cubic feet in a cubic yard', () => {
    expect(CUBIC_FEET_PER_CUBIC_YARD).toBe(27);
    expect(cubicFeetToCubicYards(27)).toBe(1);
  });

  it('converts a 10 ft x 10 ft x 4 in slab to cubic yards', () => {
    const cubicFeet = 10 * 10 * inchesToFeet(4);
    expect(roundTo(cubicFeetToCubicYards(cubicFeet), 2)).toBe(1.23);
  });

  it('converts cubic yards to cubic metres (1 yd3 = 0.764554857984 m3)', () => {
    expect(cubicYardsToCubicMeters(1)).toBeCloseTo(0.764554857984, 12);
  });

  it('handles very large values', () => {
    expect(cubicFeetToCubicYards(27e9)).toBe(1e9);
  });
});

describe('waste allowance and whole units', () => {
  it('adds a waste fraction', () => {
    expect(withWaste(10, 0.1)).toBeCloseTo(11, 10);
    expect(withWaste(10, 0)).toBe(10);
  });

  it('always rounds bags up', () => {
    expect(unitsNeeded(10, 3)).toBe(4);
    expect(unitsNeeded(9, 3)).toBe(3);
    expect(unitsNeeded(0, 3)).toBe(0);
  });

  it('ignores floating-point noise when rounding up', () => {
    expect(unitsNeeded(0.1 + 0.2, 0.1)).toBe(3);
  });
});

describe('invalid input is rejected', () => {
  it.each([
    ['negative', () => feetToMeters(-1)],
    ['NaN', () => feetToMeters(Number.NaN)],
    ['Infinity', () => cubicFeetToCubicYards(Number.POSITIVE_INFINITY)],
    ['waste above 100%', () => withWaste(10, 1.5)],
    ['zero per unit', () => unitsNeeded(10, 0)],
  ])('%s', (_label, fn) => {
    expect(fn).toThrow(RangeError);
  });
});

describe('display rounding', () => {
  it('rounds half up and never returns -0', () => {
    expect(roundTo(1.005, 2)).toBe(1.01);
    expect(Object.is(roundTo(-0.0001, 2), 0)).toBe(true);
  });
});

import { UNITS, convert, fromBase, toBase } from '../../src/lib/units/catalog';

describe('unit catalog (exact NIST definitions)', () => {
  it('defines length, area and volume from the international foot and inch', () => {
    expect(toBase(1, 'ft')).toBe(0.3048);
    expect(toBase(1, 'in')).toBe(0.0254);
    expect(toBase(1, 'sqft')).toBeCloseTo(0.09290304, 15);
    expect(toBase(1, 'cuyd')).toBeCloseTo(0.764554857984, 15);
    expect(toBase(1, 'boardft')).toBeCloseTo(0.002359737216, 15);
  });

  it('defines the US gallon (231 cu in) and the pound (0.45359237 kg)', () => {
    expect(toBase(1, 'gal')).toBeCloseTo(0.003785411784, 15);
    expect(toBase(1, 'lb')).toBe(0.45359237);
    expect(toBase(1, 'ton')).toBeCloseTo(907.18474, 9);
  });

  it('converts within a dimension and refuses across dimensions', () => {
    expect(convert(27, 'cuft', 'cuyd')).toBeCloseTo(1, 12);
    expect(convert(1, 'm', 'cm')).toBeCloseTo(100, 12);
    expect(convert(400, 'sqftPerGal', 'm2PerL')).toBeCloseTo(9.81699, 4);
    expect(() => convert(1, 'ft', 'sqft')).toThrow(RangeError);
  });

  it('round-trips every unit', () => {
    for (const id of Object.keys(UNITS) as (keyof typeof UNITS)[]) expect(fromBase(toBase(123.456, id), id)).toBeCloseTo(123.456, 9);
  });
});
