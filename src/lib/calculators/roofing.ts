/**
 * Roofing & Shingle Calculator: roof area from the footprint and the pitch,
 * plus waste, roofing squares and bundles of shingles.
 *  - roof area = footprint (plan) area × roof factor, roof factor = √(1 + (pitch ÷ 12)²)
 *    (geometry; exact for any roof whose planes all share one pitch, when the
 *    footprint includes the overhangs)
 *  - 1 square = 100 sq ft (gaf-bundles, iko-bundles, jlc-shingles)
 *  - bundles = roof area with waste ÷ coverage per bundle (about 33.3 sq ft for
 *    most shingles: 3 bundles per square; the visitor enters their product's figure)
 *  - waste default 10%: JLC says 10%; GAF and IKO say 10–15%.
 */
import { bagsForVolume, withExtra } from '../formulas/bulk';
import { toBase } from '../units/catalog';
import { countLine, line, num, show } from './result';
import { roofFactor, slopeFromAngle } from './roof-pitch';
import { extraField, MAX_PLAN_LENGTH } from './shared';
import type { CalculatorDefinition, CalculatorResult } from './types';

export const SQUARE = toBase(100, 'sqft');

export const roofingCalculator: CalculatorDefinition = {
  id: 'roofing',
  fields: [
    {
      kind: 'number',
      name: 'length',
      label: 'Footprint length (with overhangs)',
      hint: 'Measure the outside of the roof edge from above or on the ground, including the eaves overhang.',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '40', metric: '12' },
      required: true,
      allowZero: false,
      max: MAX_PLAN_LENGTH,
    },
    {
      kind: 'number',
      name: 'width',
      label: 'Footprint width (with overhangs)',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '30', metric: '9' },
      required: true,
      allowZero: false,
      max: MAX_PLAN_LENGTH,
    },
    {
      kind: 'choice',
      name: 'method',
      label: 'How do you know the roof slope?',
      defaultValue: 'pitch',
      options: [
        { value: 'pitch', label: 'Pitch (inches of rise per 12 in of run)' },
        { value: 'angle', label: 'Angle in degrees' },
      ],
    },
    {
      kind: 'number',
      name: 'pitch',
      label: 'Roof pitch',
      hint: 'For example 6 for a 6/12 roof. Use the Roof Pitch Calculator if you only know rise and run.',
      unit: { imperial: 'per12', metric: 'per12' },
      defaultValue: { imperial: '6', metric: '6' },
      required: true,
      min: 0,
      max: 24,
      showWhen: { field: 'method', values: ['pitch'] },
    },
    {
      kind: 'number',
      name: 'angle',
      label: 'Roof angle',
      unit: { imperial: 'deg', metric: 'deg' },
      defaultValue: { imperial: '25', metric: '25' },
      required: true,
      min: 0,
      max: 63.4,
      showWhen: { field: 'method', values: ['angle'] },
    },
    extraField({
      label: 'Extra for waste',
      hint: 'Trade guides suggest about 10% (JLC) or 10 to 15% (GAF, IKO). Use more for roofs with many hips, valleys or dormers.',
      defaultValue: '10',
    }),
    {
      kind: 'number',
      name: 'bundleCoverage',
      label: 'Coverage per bundle',
      hint: 'Printed on the shingle wrapper. Most 3-tab and architectural shingles cover about 33.3 sq ft (3 bundles per square).',
      unit: { imperial: 'sqft', metric: 'm2' },
      defaultValue: { imperial: '33.3', metric: '3.1' },
      required: true,
      allowZero: false,
      min: toBase(5, 'sqft'),
      max: toBase(100, 'sqft'),
    },
  ],

  compute({ numbers, choices, system }): CalculatorResult {
    const sq = system === 'imperial' ? 'sqft' : 'm2';
    const len = system === 'imperial' ? 'ft' : 'm';
    const steps: string[] = [];
    const l = numbers.length ?? 0;
    const w = numbers.width ?? 0;
    const footprint = l * w;
    steps.push(`Footprint = ${show(l, len)} × ${show(w, len)} = ${show(footprint, sq, 1)}.`);

    let ratio: number;
    if ((choices.method ?? 'pitch') === 'angle') {
      const a = numbers.angle ?? 0;
      ratio = slopeFromAngle(a);
      steps.push(`Slope ratio = tan(${num(a, 2)}°) = ${num(ratio, 4)} (${num(ratio * 12, 2)} in 12).`);
    } else {
      const p = numbers.pitch ?? 0;
      ratio = p / 12;
      steps.push(`Slope ratio = ${num(p, 2)} ÷ 12 = ${num(ratio, 4)}.`);
    }
    const factor = roofFactor(ratio);
    steps.push(`Roof factor = √(1 + ${num(ratio, 4)}²) = ${num(factor, 4)}.`);
    const roof = footprint * factor;
    steps.push(`Roof area = ${show(footprint, sq, 1)} × ${num(factor, 4)} = ${show(roof, sq, 1)}.`);

    const extraPct = numbers.waste ?? 0;
    const total = withExtra(roof, extraPct);
    if (extraPct > 0) steps.push(`Add ${num(extraPct, 1)}% waste: ${show(roof, sq, 1)} × ${num(1 + extraPct / 100, 3)} = ${show(total, sq, 1)}.`);
    const squares = total / SQUARE;
    steps.push(`Squares = ${show(total, 'sqft', 1)} ÷ 100 sq ft = ${num(squares, 2)} squares.`);
    const cover = numbers.bundleCoverage ?? toBase(33.3, 'sqft');
    const bundles = bagsForVolume(total, cover);
    steps.push(`Bundles = ${show(total, sq, 1)} ÷ ${show(cover, sq, 2)} per bundle = ${num(total / cover, 2)}, rounded up to ${num(bundles, 0)} bundles.`);

    const notes = ['Ridge caps, starter strips, underlayment, flashing and extra for hips and valleys are not included. Check the shingle maker’s instructions for your roof.'];
    if (ratio < 2 / 12 - 1e-9) notes.unshift('This is a low-slope roof (under 2 in 12). Many shingle products are not approved for it.');

    return {
      primary: [countLine('Bundles of shingles', bundles, 'bundles'), line('Roof area with waste', total, sq, 1)],
      details: [
        { label: 'Roofing squares (100 sq ft)', value: squares, unit: 'squares', decimals: 2 },
        line('Roof area before waste', roof, sq, 1),
        line('Footprint area', footprint, sq, 1),
        { label: 'Roof factor', value: factor, unit: '×', decimals: 4 },
      ],
      steps,
      notes,
    };
  },
};
