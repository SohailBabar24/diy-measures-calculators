/**
 * Shared unit helpers for the calculators. Pure functions, no DOM, so they can be
 * unit-tested in isolation. Conversion factors are exact definitions:
 * 1 in = 25.4 mm (international inch), 1 ft = 12 in, 1 yd = 3 ft.
 */

export const MM_PER_INCH = 25.4;
export const INCHES_PER_FOOT = 12;
export const FEET_PER_YARD = 3;
/** Exact by definition. Written as a literal because 25.4 * 12 / 1000 has floating-point error. */
export const METERS_PER_FOOT = 0.3048;
export const CUBIC_FEET_PER_CUBIC_YARD = FEET_PER_YARD ** 3; // 27

export function assertFiniteNonNegative(value: number, name = 'value'): void {
  if (!Number.isFinite(value)) throw new RangeError(`${name} must be a finite number`);
  if (value < 0) throw new RangeError(`${name} must not be negative`);
}

export function feetToMeters(feet: number): number {
  assertFiniteNonNegative(feet, 'feet');
  return feet * METERS_PER_FOOT;
}

export function metersToFeet(meters: number): number {
  assertFiniteNonNegative(meters, 'meters');
  return meters / METERS_PER_FOOT;
}

export function inchesToFeet(inches: number): number {
  assertFiniteNonNegative(inches, 'inches');
  return inches / INCHES_PER_FOOT;
}

export function cubicFeetToCubicYards(cubicFeet: number): number {
  assertFiniteNonNegative(cubicFeet, 'cubicFeet');
  return cubicFeet / CUBIC_FEET_PER_CUBIC_YARD;
}

export function cubicYardsToCubicMeters(cubicYards: number): number {
  assertFiniteNonNegative(cubicYards, 'cubicYards');
  return cubicYards * (FEET_PER_YARD * METERS_PER_FOOT) ** 3;
}

/** Adds a waste allowance, e.g. withWaste(10, 0.1) === 11. */
export function withWaste(quantity: number, wasteFraction: number): number {
  assertFiniteNonNegative(quantity, 'quantity');
  assertFiniteNonNegative(wasteFraction, 'wasteFraction');
  if (wasteFraction > 1) throw new RangeError('wasteFraction must be between 0 and 1');
  return quantity * (1 + wasteFraction);
}

/**
 * Whole units needed to cover a quantity (bags, boards, boxes). Always rounds up,
 * with a small tolerance so floating-point noise like 3.0000000001 stays 3.
 */
export function unitsNeeded(quantity: number, perUnit: number): number {
  assertFiniteNonNegative(quantity, 'quantity');
  assertFiniteNonNegative(perUnit, 'perUnit');
  if (perUnit === 0) throw new RangeError('perUnit must be greater than zero');
  const raw = quantity / perUnit;
  // "+ 0" turns -0 (from Math.ceil of a tiny negative) into 0.
  return Math.max(0, Math.ceil(raw - 1e-9)) + 0;
}

/** Rounds for display to a fixed number of decimals without "-0". */
export function roundTo(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) throw new RangeError('value must be a finite number');
  const factor = 10 ** decimals;
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}
