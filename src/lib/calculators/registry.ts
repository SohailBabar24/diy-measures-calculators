/**
 * All calculators available to the browser script, by id.
 * Add each new calculator here once it has passed its tests.
 * A calculator's id is its catalog slug without "-calculator"
 * (concrete-calculator → concrete); see registryIdForSlug().
 */
import { boardFootCalculator } from './board-foot';
import { brickCalculator } from './brick';
import { rebarCalculator } from './rebar';
import { concreteCalculator } from './concrete';
import { concreteBlockCalculator } from './concrete-block';
import { cubicYardCalculator } from './cubic-yard';
import { deckCalculator } from './deck';
import { drywallCalculator } from './drywall';
import { exampleAreaCalculator } from './example-area';
import { fenceCalculator } from './fence';
import { gravelCalculator } from './gravel';
import { groutCalculator } from './grout';
import { insulationCalculator } from './insulation';
import { mulchCalculator } from './mulch';
import { paintCalculator } from './paint';
import { paverCalculator } from './paver';
import { roofPitchCalculator } from './roof-pitch';
import { roofingCalculator } from './roofing';
import { soilCalculator } from './soil';
import { squareFootageCalculator } from './square-footage';
import { stairCalculator } from './stair';
import { tileCalculator } from './tile';
import type { CalculatorDefinition } from './types';

export const CALCULATORS: Record<string, CalculatorDefinition> = Object.fromEntries(
  [exampleAreaCalculator, concreteCalculator, squareFootageCalculator, cubicYardCalculator, gravelCalculator, soilCalculator,
    mulchCalculator, paintCalculator, tileCalculator, stairCalculator, roofPitchCalculator,
    roofingCalculator, deckCalculator, fenceCalculator, paverCalculator, boardFootCalculator, concreteBlockCalculator, insulationCalculator, drywallCalculator, groutCalculator, brickCalculator, rebarCalculator].map(
    (c) => [c.id, c],
  ),
);

/** Registry id for a catalog slug, e.g. "gravel-calculator" → "gravel". */
export function registryIdForSlug(slug: string): string {
  return slug.replace(/-calculator$/, '');
}
