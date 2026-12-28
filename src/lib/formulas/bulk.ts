/**
 * Bulk materials (gravel, sand, soil, mulch): weight from volume and density,
 * and whole bags from volume. SI base units: m³, kg, kg/m³.
 * Sources (src/data/sources.ts): nm-emnrd-conversion, wisdot-weight-volume, nrcs-bulk-density.
 */
import { assertFiniteNonNegative, unitsNeeded } from '../units';

/** Weight (kg) of a volume (m³) of material with a density (kg/m³). */
export function weightFromVolume(volumeM3: number, densityKgPerM3: number): number {
  assertFiniteNonNegative(volumeM3, 'volume');
  assertFiniteNonNegative(densityKgPerM3, 'density');
  return volumeM3 * densityKgPerM3;
}

/** Whole bags of a given size (m³ per bag) needed for a volume (m³), rounded up. */
export function bagsForVolume(volumeM3: number, bagM3: number): number {
  return unitsNeeded(volumeM3, bagM3);
}

/** Volume after adding a percentage extra (e.g. 10 → ×1.10). */
export function withExtra(volume: number, extraPct: number): number {
  assertFiniteNonNegative(extraPct, 'extra percentage');
  return volume * (1 + extraPct / 100);
}
