/**
 * Gravel & Stone Calculator: volume of an area at a depth, then weight from a
 * density the visitor can see and change.
 * Densities (tons per cubic yard):
 *  - gravel 1/4"–2": 1.42 and sand: 1.45 (nm-emnrd-conversion, BLM factors)
 *  - compacted crushed stone base: 1.80 (wisdot-weight-volume, dense graded base 1.80–1.86)
 */
import { weightFromVolume, withExtra } from '../formulas/bulk';
import { toBase } from '../units/catalog';
import { line, num, show } from './result';
import {
  areaDimensionFields,
  areaShapeField,
  areaUnit,
  computeShapeArea,
  depthField,
  extraField,
  lengthUnit,
  quantityField,
  smallUnit,
  volumeUnit,
} from './shared';
import type { CalculatorDefinition, CalculatorResult } from './types';

/** Built-in materials with their density in tons per cubic yard and the source. */
export const GRAVEL_MATERIALS = {
  gravel: { label: 'Gravel (1/4 to 2 in)', tonsPerCuyd: 1.42 },
  crushed: { label: 'Crushed stone base, compacted', tonsPerCuyd: 1.8 },
  sand: { label: 'Sand', tonsPerCuyd: 1.45 },
} as const;

type MaterialId = keyof typeof GRAVEL_MATERIALS;

export const gravelCalculator: CalculatorDefinition = {
  id: 'gravel',
  fields: [
    {
      kind: 'choice',
      name: 'material',
      label: 'Material',
      defaultValue: 'gravel',
      options: [
        ...Object.entries(GRAVEL_MATERIALS).map(([value, m]) => ({ value, label: `${m.label}: ${num(m.tonsPerCuyd, 2)} tons/cu yd` })),
        { value: 'custom', label: 'My supplier’s figure' },
      ],
    },
    {
      kind: 'number',
      name: 'density',
      label: 'Weight per volume',
      hint: 'Ask your supplier or quarry; it is often on their price list or ticket.',
      unit: { imperial: 'tonPerCuyd', metric: 'tPerM3' },
      defaultValue: { imperial: '1.4', metric: '1.66' },
      required: true,
      allowZero: false,
      min: toBase(0.3, 'tonPerCuyd'),
      max: toBase(3, 'tonPerCuyd'),
      showWhen: { field: 'material', values: ['custom'] },
    },
    areaShapeField('Shape of the area'),
    ...areaDimensionFields({ length: { imperial: '20', metric: '6' }, width: { imperial: '10', metric: '3' } }),
    depthField({
      label: 'Depth',
      hint: 'Paths and patios often use 2 to 4 in (5 to 10 cm); driveways more. Your project plan decides.',
      imperial: '3',
      metric: '8',
      max: 1.524,
    }),
    quantityField(),
    extraField({
      label: 'Extra for compaction and spreading',
      hint: 'Our planning default is 10%. Use less for a loose top layer, more if you will compact a base.',
      defaultValue: '10',
    }),
  ],

  compute(input): CalculatorResult {
    const { numbers, choices, system } = input;
    const material = (choices.material ?? 'gravel') as MaterialId | 'custom';
    const density =
      material === 'custom' ? (numbers.density ?? 0) : toBase(GRAVEL_MATERIALS[material]?.tonsPerCuyd ?? 1.42, 'tonPerCuyd');
    const quantity = Math.round(numbers.quantity ?? 1);
    const extraPct = numbers.waste ?? 0;
    const depth = numbers.depth ?? 0;
    const vol = volumeUnit(system);
    const { area, steps } = computeShapeArea(input);

    const each = area * depth;
    steps.push(`Volume = area × depth = ${show(area, areaUnit(system))} × ${show(depth, smallUnit(system))} (${show(depth, lengthUnit(system), 3)}) = ${show(each, vol, 3)}.`);
    const net = each * quantity;
    if (quantity > 1) steps.push(`Multiply by ${quantity}: ${show(each, vol, 3)} × ${quantity} = ${show(net, vol, 3)}.`);
    const total = withExtra(net, extraPct);
    if (extraPct > 0) steps.push(`Add ${num(extraPct, 1)}% extra: ${show(net, vol, 3)} × ${num(1 + extraPct / 100, 3)} = ${show(total, vol, 3)}.`);
    if (system === 'imperial') steps.push(`Cubic yards = cubic feet ÷ 27 = ${show(total, 'cuyd', 2)}.`);

    const weight = weightFromVolume(total, density);
    steps.push(
      system === 'imperial'
        ? `Weight = cubic yards × tons per cubic yard = ${show(total, 'cuyd', 3)} × ${show(density, 'tonPerCuyd', 2)} = ${show(weight, 'ton', 2)}.`
        : `Weight = cubic metres × tonnes per cubic metre = ${show(total, 'm3', 3)} × ${show(density, 'tPerM3', 2)} = ${show(weight, 't', 2)}.`,
    );

    return {
      primary:
        system === 'imperial'
          ? [line('Gravel to order', weight, 'ton', 2), line('Gravel to order', weight, 't', 2)]
          : [line('Gravel to order', weight, 't', 2), line('Gravel to order', weight, 'ton', 2)],
      details: [
        system === 'imperial' ? line('Volume', total, 'cuyd', 2) : line('Volume', total, 'm3', 2),
        system === 'imperial' ? line('Volume in cubic feet', total, 'cuft', 1) : line('Volume in cubic yards', total, 'cuyd', 2),
        system === 'imperial' ? line('Weight per volume used', density, 'tonPerCuyd', 2) : line('Weight per volume used', density, 'tPerM3', 2),
        line('Area covered', area * quantity, areaUnit(system), 1),
      ],
      steps,
      notes: ['Weights are estimates. Stone weighs more when wet, and every quarry’s product is different, so confirm with your supplier.'],
    };
  },
};
