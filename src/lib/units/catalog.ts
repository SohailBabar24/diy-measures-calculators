/**
 * Unit catalog. Every input is converted to a base unit before a formula runs,
 * and every result is converted back for display. Base units are SI:
 * length m, area m², volume m³, mass kg. Dimensionless units (%, counts,
 * ratios) have no conversion.
 *
 * Factors are exact definitions (international yard and pound agreement, 1959;
 * US liquid gallon = 231 cubic inches). Source: NIST Handbook 44 (2024),
 * Appendix C, General Tables of Units of Measurement. See src/data/sources.ts.
 */

export type Dimension = 'length' | 'area' | 'volume' | 'mass' | 'coverage' | 'density' | 'pricePerArea' | 'pricePerVolume' | 'none';

export interface UnitInfo {
  /** Short label shown next to inputs and results. */
  symbol: string;
  /** Spoken/long name, used in hints and explanations. */
  name: string;
  dimension: Dimension;
  /** Multiply a value in this unit by `toBase` to get the base SI unit. */
  toBase: number;
}

const FT = 0.3048; // exact
const IN = 0.0254; // exact
const YD = 0.9144; // exact
const GAL = 231 * IN ** 3; // US liquid gallon, exact: 0.003785411784 m³
const LB = 0.45359237; // exact

export const UNITS = {
  // length (base m)
  in: { symbol: 'in', name: 'inches', dimension: 'length', toBase: IN },
  ft: { symbol: 'ft', name: 'feet', dimension: 'length', toBase: FT },
  yd: { symbol: 'yd', name: 'yards', dimension: 'length', toBase: YD },
  mm: { symbol: 'mm', name: 'millimetres', dimension: 'length', toBase: 0.001 },
  cm: { symbol: 'cm', name: 'centimetres', dimension: 'length', toBase: 0.01 },
  m: { symbol: 'm', name: 'metres', dimension: 'length', toBase: 1 },
  // area (base m²)
  sqin: { symbol: 'sq in', name: 'square inches', dimension: 'area', toBase: IN * IN },
  sqft: { symbol: 'sq ft', name: 'square feet', dimension: 'area', toBase: FT * FT },
  sqyd: { symbol: 'sq yd', name: 'square yards', dimension: 'area', toBase: YD * YD },
  m2: { symbol: 'm²', name: 'square metres', dimension: 'area', toBase: 1 },
  acre: { symbol: 'acres', name: 'acres (43,560 sq ft)', dimension: 'area', toBase: 43560 * FT * FT },
  ha: { symbol: 'ha', name: 'hectares', dimension: 'area', toBase: 10000 },
  // volume (base m³)
  cuin: { symbol: 'cu in', name: 'cubic inches', dimension: 'volume', toBase: IN ** 3 },
  cuft: { symbol: 'cu ft', name: 'cubic feet', dimension: 'volume', toBase: FT ** 3 },
  cuyd: { symbol: 'cu yd', name: 'cubic yards', dimension: 'volume', toBase: YD ** 3 },
  boardft: { symbol: 'board ft', name: 'board feet', dimension: 'volume', toBase: 144 * IN ** 3 },
  gal: { symbol: 'gal', name: 'US gallons', dimension: 'volume', toBase: GAL },
  L: { symbol: 'L', name: 'litres', dimension: 'volume', toBase: 0.001 },
  m3: { symbol: 'm³', name: 'cubic metres', dimension: 'volume', toBase: 1 },
  // mass (base kg)
  lb: { symbol: 'lb', name: 'pounds', dimension: 'mass', toBase: LB },
  ton: { symbol: 'tons', name: 'US short tons (2,000 lb)', dimension: 'mass', toBase: 2000 * LB },
  kg: { symbol: 'kg', name: 'kilograms', dimension: 'mass', toBase: 1 },
  t: { symbol: 't', name: 'metric tonnes (1,000 kg)', dimension: 'mass', toBase: 1000 },
  // coverage (area per volume, base m² per m³)
  sqftPerGal: { symbol: 'sq ft/gal', name: 'square feet per gallon', dimension: 'coverage', toBase: (FT * FT) / GAL },
  m2PerL: { symbol: 'm²/L', name: 'square metres per litre', dimension: 'coverage', toBase: 1 / 0.001 },
  // density (base kg/m³)
  tonPerCuyd: { symbol: 'tons/cu yd', name: 'US tons per cubic yard', dimension: 'density', toBase: (2000 * LB) / YD ** 3 },
  lbPerCuft: { symbol: 'lb/cu ft', name: 'pounds per cubic foot', dimension: 'density', toBase: LB / FT ** 3 },
  tPerM3: { symbol: 't/m³', name: 'tonnes per cubic metre', dimension: 'density', toBase: 1000 },
  // money per area (base: money per m²); currency-neutral
  perSqft: { symbol: 'per sq ft', name: 'per square foot', dimension: 'pricePerArea', toBase: 1 / (FT * FT) },
  perM2: { symbol: 'per m²', name: 'per square metre', dimension: 'pricePerArea', toBase: 1 },
  // money per volume (base: money per m³); currency-neutral
  perBoardft: { symbol: 'per board ft', name: 'per board foot', dimension: 'pricePerVolume', toBase: 1 / (144 * IN ** 3) },
  perM3: { symbol: 'per m³', name: 'per cubic metre', dimension: 'pricePerVolume', toBase: 1 },
  // dimensionless
  pct: { symbol: '%', name: 'percent', dimension: 'none', toBase: 1 },
  count: { symbol: '', name: '', dimension: 'none', toBase: 1 },
  deg: { symbol: '°', name: 'degrees', dimension: 'none', toBase: 1 },
  per12: { symbol: 'in per 12 in', name: 'inches of rise per 12 inches of run', dimension: 'none', toBase: 1 },
} as const satisfies Record<string, UnitInfo>;

export type UnitId = keyof typeof UNITS;

export function unitInfo(unit: UnitId): UnitInfo {
  return UNITS[unit];
}

/** Converts a value in `unit` to the base SI unit of its dimension. */
export function toBase(value: number, unit: UnitId): number {
  return value * UNITS[unit].toBase;
}

/** Converts a value in the base SI unit to `unit`. */
export function fromBase(value: number, unit: UnitId): number {
  return value / UNITS[unit].toBase;
}

/** Converts between two units of the same dimension. */
export function convert(value: number, from: UnitId, to: UnitId): number {
  if (UNITS[from].dimension !== UNITS[to].dimension) {
    throw new RangeError(`Cannot convert ${from} to ${to}: different dimensions`);
  }
  if (from === to) return value;
  return fromBase(toBase(value, from), to);
}
