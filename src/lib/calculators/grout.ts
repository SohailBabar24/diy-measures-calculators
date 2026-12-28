/**
 * Grout & Thinset Calculator: sanded grout and thin-set mortar for a tiled floor or wall.
 *
 *  Grout (geometry):
 *   - each tile with its joint covers (L + j) × (W + j); the joint part of that
 *     is (L + j)(W + j) − L × W
 *   - grout volume = area × joint share × tile thickness (the joint depth)
 *   - 25 lb bags = volume ÷ 385 cu in. Custom Building Products’ Polyblend Plus
 *     chart (custom-polyblend-plus) works out, row by row, to 385–402 cu in of
 *     joint filled per 25 lb bag with this exact formula; we use the low end.
 *  Thin-set (manufacturer chart, custom-versabond, custom-nslt):
 *   - 50 lb bags = area × (1 + extra %) ÷ coverage per bag for the trowel notch
 *     (minimum coverage: 1/4 × 1/4 in 90 sq ft, 1/4 × 3/8 in 60, 1/2 × 1/2 in 42)
 * The 10% extra default is OUR planning figure.
 */
import { bagsForVolume, withExtra } from '../formulas/bulk';
import { toBase } from '../units/catalog';
import { countLine, line, num, show } from './result';
import { areaDimensionFields, areaShapeField, areaUnit, computeShapeArea, extraField } from './shared';
import type { CalculatorDefinition, CalculatorResult } from './types';

/** Joint volume one 25 lb bag of sanded grout fills (m³): 385 cu in, from the Polyblend Plus chart. */
export const GROUT_BAG_VOLUME = toBase(385, 'cuin');
export const GROUT_BAG_LB = 25;
export const THINSET_BAG_LB = 50;

/** Minimum coverage per 50 lb bag of thin-set, by square-notch trowel (m²). */
export const TROWELS: Record<string, { label: string; coverage: number }> = {
  '1/4x1/4': { label: '1/4 × 1/4 in (6 × 6 mm) square notch', coverage: toBase(90, 'sqft') },
  '1/4x3/8': { label: '1/4 × 3/8 in (6 × 10 mm) square notch', coverage: toBase(60, 'sqft') },
  '1/2x1/2': { label: '1/2 × 1/2 in (12 × 12 mm) square notch', coverage: toBase(42, 'sqft') },
};

/** Share of the floor taken up by grout joints: ((L + j)(W + j) − L·W) ÷ ((L + j)(W + j)). */
export function jointShare(length: number, width: number, joint: number): number {
  const cell = (length + joint) * (width + joint);
  return (cell - length * width) / cell;
}

function sizeField(name: string, label: string, hint: string | undefined, unit: { imperial: 'in'; metric: 'cm' | 'mm' }, imperial: string, metric: string, min: number, max: number, allowZero = false): CalculatorDefinition['fields'][number] {
  return {
    kind: 'number',
    name,
    label,
    hint,
    unit,
    defaultValue: { imperial, metric },
    required: true,
    allowZero,
    min,
    max,
  };
}

export const groutCalculator: CalculatorDefinition = {
  id: 'grout',
  fields: [
    areaShapeField('Shape of the floor or wall'),
    ...areaDimensionFields({ length: { imperial: '12', metric: '4' }, width: { imperial: '10', metric: '3' } }),
    sizeField('tileLength', 'Tile length', undefined, { imperial: 'in', metric: 'cm' }, '12', '30', toBase(0.5, 'in'), toBase(120, 'in')),
    sizeField('tileWidth', 'Tile width', undefined, { imperial: 'in', metric: 'cm' }, '12', '30', toBase(0.5, 'in'), toBase(120, 'in')),
    sizeField('thickness', 'Tile thickness', 'The joint is filled to about the full tile thickness.', { imperial: 'in', metric: 'mm' }, '3/8', '10', toBase(1 / 16, 'in'), toBase(2, 'in')),
    sizeField('joint', 'Grout joint width', 'Use the joint width recommended for your tile.', { imperial: 'in', metric: 'mm' }, '1/8', '3', toBase(1 / 32, 'in'), toBase(1, 'in')),
    {
      kind: 'choice',
      name: 'trowel',
      label: 'Trowel for the thin-set',
      hint: 'Larger tiles and uneven stone need bigger notches. Follow the mortar bag and the tile maker.',
      defaultValue: '1/4x3/8',
      options: [
        ...Object.entries(TROWELS).map(([value, t]) => ({ value, label: t.label })),
        { value: 'custom', label: 'Other: enter the coverage from my bag' },
      ],
    },
    {
      kind: 'number',
      name: 'thinsetCoverage',
      label: 'Thin-set coverage per bag',
      hint: 'From the coverage chart on your mortar bag, for your trowel.',
      unit: { imperial: 'sqft', metric: 'm2' },
      defaultValue: { imperial: '60', metric: '5.6' },
      required: true,
      allowZero: false,
      min: toBase(5, 'sqft'),
      max: toBase(300, 'sqft'),
      showWhen: { field: 'trowel', values: ['custom'] },
    },
    extraField({
      label: 'Extra for waste',
      hint: 'Our planning default is 10%, for mixing loss, uneven joints and back-buttering.',
      defaultValue: '10',
    }),
  ],

  compute(input): CalculatorResult {
    const { numbers, choices, system } = input;
    const imperial = system === 'imperial';
    const sq = areaUnit(system);
    const small = imperial ? 'in' : 'cm';
    const thin = imperial ? 'in' : 'mm';
    const { area, steps } = computeShapeArea(input);
    const L = numbers.tileLength ?? 0;
    const W = numbers.tileWidth ?? 0;
    const d = numbers.thickness ?? 0;
    const j = numbers.joint ?? 0;
    const extraPct = numbers.waste ?? 0;

    const share = jointShare(L, W, j);
    steps.push(
      `Joint share = ((${show(L, small)} + ${show(j, thin, 3)}) × (${show(W, small)} + ${show(j, thin, 3)}) − ${show(L, small)} × ${show(W, small)}) ÷ ((${show(L, small)} + ${show(j, thin, 3)}) × (${show(W, small)} + ${show(j, thin, 3)})) = ${num(share * 100, 2)}% of the surface.`,
    );
    const volume = area * share * d;
    const volUnit = imperial ? 'cuin' : 'L';
    steps.push(`Grout volume = ${show(area, sq)} × ${num(share * 100, 2)}% × ${show(d, thin, 3)} deep = ${show(volume, volUnit, imperial ? 0 : 2)}.`);
    const withWaste = withExtra(volume, extraPct);
    if (extraPct > 0) steps.push(`Add ${num(extraPct, 1)}% extra: ${show(withWaste, volUnit, imperial ? 0 : 2)}.`);
    const groutBags = bagsForVolume(withWaste, GROUT_BAG_VOLUME);
    const weight = toBase((withWaste / GROUT_BAG_VOLUME) * GROUT_BAG_LB, 'lb');
    steps.push(
      `Grout bags = ${show(withWaste, volUnit, imperial ? 0 : 2)} ÷ ${show(GROUT_BAG_VOLUME, volUnit, imperial ? 0 : 2)} per 25 lb bag = ${num(withWaste / GROUT_BAG_VOLUME, 2)}, rounded up to ${num(groutBags, 0)} bags (about ${show(weight, imperial ? 'lb' : 'kg', 1)} of powder).`,
    );

    const trowel = choices.trowel ?? '1/4x3/8';
    const coverage = trowel === 'custom' ? (numbers.thinsetCoverage ?? 0) : (TROWELS[trowel] ?? TROWELS['1/4x3/8']!).coverage;
    const tileTotal = withExtra(area, extraPct);
    const thinsetBags = bagsForVolume(tileTotal, coverage);
    steps.push(`Thin-set bags = ${show(tileTotal, sq)} ÷ ${show(coverage, sq, 1)} per 50 lb bag = ${num(tileTotal / coverage, 2)}, rounded up to ${num(thinsetBags, 0)} bags.`);

    return {
      primary: [countLine('Grout (25 lb bags)', groutBags, 'bags'), countLine('Thin-set (50 lb bags)', thinsetBags, 'bags')],
      details: [
        line('Grout powder (approx.)', weight, imperial ? 'lb' : 'kg', 1),
        line('Grout volume with extra', withWaste, volUnit, imperial ? 0 : 2),
        line('Area to tile', area, sq, 1),
        line('Thin-set coverage per bag', coverage, sq, 1),
      ],
      steps,
      notes: [
        'Grout is for sanded cement grout; premixed and epoxy grouts come in pails with their own charts. Thin-set coverage is the lowest figure on Custom Building Products’ charts, so you may have some left over.',
        'Use the grout type and joint width that your tile maker and the grout bag recommend.',
      ],
    };
  },
};
