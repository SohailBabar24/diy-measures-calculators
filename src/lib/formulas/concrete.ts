/**
 * Concrete volume formulas. Inputs and outputs in SI base units (metres, m³).
 * Sources (see src/data/sources.ts):
 *  - geometry: volume of a rectangular prism = L × W × H; volume of a cylinder = π × r² × h.
 *  - bag yields: QUIKRETE Concrete Mix (No. 1101) data sheet: 80 lb ≈ 0.60 cu ft,
 *    60 lb ≈ 0.45 cu ft, 40 lb ≈ 0.30 cu ft.
 *  - part loads: Cemstone Dispatch Guidelines 2026 (a US ready-mix supplier): loads of less
 *    than 6¼ cubic yards are subject to a part-load charge. Other suppliers set their own limits.
 */
import { assertFiniteNonNegative, unitsNeeded } from '../units';
import { toBase } from '../units/catalog';
import { rectangularVolume } from './geometry';

/** Volume of a rectangular slab, footing or wall. */
export function rectangularPourVolume(length: number, width: number, thickness: number): number {
  return rectangularVolume(length, width, thickness);
}

/** Volume of a round column, post hole or tube form. */
export function cylinderVolume(diameter: number, height: number): number {
  assertFiniteNonNegative(diameter, 'diameter');
  assertFiniteNonNegative(height, 'height');
  return Math.PI * (diameter / 2) ** 2 * height;
}

export interface BagSize {
  /** Label, e.g. "80 lb". */
  label: string;
  /** Bag mass in kg. */
  massKg: number;
  /** Concrete volume one bag makes, in m³. */
  yieldM3: number;
  /** True when the yield is taken from a manufacturer's data sheet; false when scaled from it. */
  published: boolean;
}

const cuft = (v: number) => toBase(v, 'cuft');
const lb = (v: number) => toBase(v, 'lb');

/** US bags with yields published on the QUIKRETE Concrete Mix data sheet. */
export const US_BAGS: BagSize[] = [
  { label: '80 lb', massKg: lb(80), yieldM3: cuft(0.6), published: true },
  { label: '60 lb', massKg: lb(60), yieldM3: cuft(0.45), published: true },
  { label: '40 lb', massKg: lb(40), yieldM3: cuft(0.3), published: true },
];

/**
 * Yield per kilogram of dry mix implied by the published 80 lb bag (≈ 0.000468 m³/kg).
 * Used to estimate metric bag sizes, which vary by brand and country.
 */
export const YIELD_M3_PER_KG = cuft(0.6) / lb(80);

/** Common metric bag sizes (CA 30 kg; UK and AU 20–25 kg). Yields are estimates. */
export const METRIC_BAGS: BagSize[] = [30, 25, 20].map((kg) => ({
  label: `${kg} kg`,
  massKg: kg,
  yieldM3: kg * YIELD_M3_PER_KG,
  published: false,
}));

/** Whole bags needed for a volume (always rounded up). */
export function bagsNeeded(volumeM3: number, bag: BagSize): number {
  return unitsNeeded(volumeM3, bag.yieldM3);
}

/** Ready-mix is ordered in steps; we round up to the next quarter cubic yard (imperial) or quarter cubic metre (metric). */
export const READY_MIX_STEP = { imperial: toBase(0.25, 'cuyd'), metric: 0.25 } as const;

/** Volume to order from a ready-mix plant: the volume rounded up to the next step. */
export function readyMixOrder(volumeM3: number, system: 'imperial' | 'metric'): number {
  const step = READY_MIX_STEP[system];
  return unitsNeeded(volumeM3, step) * step;
}

/**
 * Below this volume one US supplier (Cemstone, 2026) adds a part-load charge: 6¼ cubic yards.
 * Used only to warn that a small truck order may cost extra; it is not a universal rule.
 */
export const PART_LOAD_BELOW_M3 = toBase(6.25, 'cuyd');

/** Dry weight of a number of bags, in kg (what you lift, carry and mix by hand). */
export function bagWeightKg(count: number, bag: BagSize): number {
  assertFiniteNonNegative(count, 'count');
  return count * bag.massKg;
}
