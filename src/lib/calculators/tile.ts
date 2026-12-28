/**
 * Tile Calculator: tiles and boxes for a floor or wall area.
 * Each tile covers (tile length + joint) × (tile width + joint), because every
 * tile "owns" half the grout joint on each side. Tiles = area × (1 + waste %) ÷
 * that coverage, rounded up; boxes = tiles ÷ tiles per box, rounded up.
 * Source: geometry. The waste default is our planning figure (labelled as such).
 */
import { bagsForVolume, withExtra } from '../formulas/bulk';
import { toBase } from '../units/catalog';
import { countLine, line, num, show } from './result';
import { areaDimensionFields, areaShapeField, areaUnit, computeShapeArea, extraField } from './shared';
import type { CalculatorDefinition, CalculatorResult, ResultLine } from './types';

/** Area one tile covers including its share of the joint (m²). */
export function tileCoverage(length: number, width: number, joint: number): number {
  return (length + joint) * (width + joint);
}

export const tileCalculator: CalculatorDefinition = {
  id: 'tile',
  fields: [
    areaShapeField('Shape of the floor or wall'),
    ...areaDimensionFields({ length: { imperial: '12', metric: '4' }, width: { imperial: '10', metric: '3' } }),
    {
      kind: 'number',
      name: 'tileLength',
      label: 'Tile length',
      unit: { imperial: 'in', metric: 'cm' },
      defaultValue: { imperial: '12', metric: '30' },
      required: true,
      allowZero: false,
      min: toBase(0.25, 'in'),
      max: toBase(120, 'in'),
    },
    {
      kind: 'number',
      name: 'tileWidth',
      label: 'Tile width',
      unit: { imperial: 'in', metric: 'cm' },
      defaultValue: { imperial: '12', metric: '30' },
      required: true,
      allowZero: false,
      min: toBase(0.25, 'in'),
      max: toBase(120, 'in'),
    },
    {
      kind: 'number',
      name: 'joint',
      label: 'Grout joint width',
      hint: 'Use the joint width recommended for your tile. Enter 0 for none.',
      unit: { imperial: 'in', metric: 'mm' },
      defaultValue: { imperial: '1/8', metric: '3' },
      required: true,
      allowZero: true,
      min: 0,
      max: toBase(1, 'in'),
    },
    extraField({
      label: 'Extra for cuts and breakage',
      hint: 'Our planning default is 10%. Use more for diagonal layouts, small rooms or large tiles.',
      defaultValue: '10',
    }),
    {
      kind: 'number',
      name: 'perBox',
      label: 'Tiles per box (optional)',
      hint: 'Printed on the box. Leave empty if you buy single tiles.',
      unit: { imperial: 'count', metric: 'count' },
      required: false,
      allowZero: false,
      min: 1,
      max: 1000,
    },
  ],

  compute(input): CalculatorResult {
    const { numbers, system } = input;
    const sq = areaUnit(system);
    const small = system === 'imperial' ? 'in' : 'cm';
    const jointUnit = system === 'imperial' ? 'in' : 'mm';
    const { area, steps } = computeShapeArea(input);
    const extraPct = numbers.waste ?? 0;
    const L = numbers.tileLength ?? 0;
    const W = numbers.tileWidth ?? 0;
    const j = numbers.joint ?? 0;

    const cover = tileCoverage(L, W, j);
    steps.push(
      `One tile with its joint covers (${show(L, small)} + ${show(j, jointUnit, 3)}) × (${show(W, small)} + ${show(j, jointUnit, 3)}) = ${show(cover, system === 'imperial' ? 'sqin' : 'm2', system === 'imperial' ? 2 : 4)}${system === 'imperial' ? ` = ${show(cover, 'sqft', 4)}` : ''}.`,
    );
    const total = withExtra(area, extraPct);
    if (extraPct > 0) steps.push(`Add ${num(extraPct, 1)}% extra: ${show(area, sq)} × ${num(1 + extraPct / 100, 3)} = ${show(total, sq)}.`);
    const tiles = bagsForVolume(total, cover);
    steps.push(`Tiles = ${show(total, sq)} ÷ ${show(cover, sq, 4)} per tile = ${num(total / cover, 2)}, rounded up to ${num(tiles, 0)} tiles.`);

    const details: ResultLine[] = [];
    const perBox = numbers.perBox;
    if (perBox !== undefined && perBox > 0) {
      const boxes = Math.ceil(tiles / Math.round(perBox) - 1e-9);
      details.push(countLine('Boxes', boxes, 'boxes'));
      steps.push(`Boxes = ${num(tiles, 0)} tiles ÷ ${num(Math.round(perBox), 0)} per box, rounded up = ${num(boxes, 0)} boxes.`);
    }
    details.push(
      line('Area to cover', area, sq, 2),
      line('Area including extra', total, sq, 2),
      countLine('Tiles without extra', bagsForVolume(area, cover), 'tiles'),
    );

    return {
      primary: [countLine('Tiles needed', tiles, 'tiles')],
      details,
      steps,
    };
  },
};
