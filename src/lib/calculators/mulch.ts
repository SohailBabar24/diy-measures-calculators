/**
 * Mulch Calculator: volume for beds at a depth, in cubic yards / m³ and bags of
 * the size the visitor enters.
 * Sources: geometry, nist-hb44-appc; depth guidance 2–4 in from umn-mulching and
 * msu-p2301 (shown as advice, not used in the formula).
 */
import { bagsForVolume, withExtra } from '../formulas/bulk';
import { toBase } from '../units/catalog';
import { countLine, line, num, show } from './result';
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

export const mulchCalculator: CalculatorDefinition = {
  id: 'mulch',
  fields: [
    areaShapeField('Shape of the bed'),
    ...areaDimensionFields({ length: { imperial: '20', metric: '6' }, width: { imperial: '5', metric: '1.5' } }),
    depthField({
      label: 'Mulch depth',
      hint: 'University extension guides commonly suggest 2 to 4 in (5 to 10 cm) for beds.',
      imperial: '3',
      metric: '7.5',
      max: 0.6096,
    }),
    quantityField('Number of identical beds.'),
    extraField({
      label: 'Extra (optional)',
      hint: 'Leave at 0% for the exact amount. Add some if the mulch will settle or you are topping up uneven beds.',
      defaultValue: '0',
    }),
    {
      kind: 'number',
      name: 'bagSize',
      label: 'Bag size',
      hint: 'The volume printed on the bag you plan to buy.',
      unit: { imperial: 'cuft', metric: 'L' },
      defaultValue: { imperial: '2', metric: '50' },
      required: true,
      allowZero: false,
      min: toBase(0.1, 'cuft'),
      max: toBase(100, 'cuft'),
    },
  ],

  compute(input): CalculatorResult {
    const { numbers, system } = input;
    const quantity = Math.round(numbers.quantity ?? 1);
    const extraPct = numbers.waste ?? 0;
    const depth = numbers.depth ?? 0;
    const bag = numbers.bagSize ?? toBase(2, 'cuft');
    const vol = volumeUnit(system);
    const bagUnit = system === 'imperial' ? 'cuft' : 'L';
    const { area, steps } = computeShapeArea(input);

    const each = area * depth;
    steps.push(`Volume = area × depth = ${show(area, areaUnit(system))} × ${show(depth, smallUnit(system))} (${show(depth, lengthUnit(system), 3)}) = ${show(each, vol, 3)}.`);
    const net = each * quantity;
    if (quantity > 1) steps.push(`Multiply by ${quantity}: ${show(each, vol, 3)} × ${quantity} = ${show(net, vol, 3)}.`);
    const total = withExtra(net, extraPct);
    if (extraPct > 0) steps.push(`Add ${num(extraPct, 1)}% extra: ${show(net, vol, 3)} × ${num(1 + extraPct / 100, 3)} = ${show(total, vol, 3)}.`);
    if (system === 'imperial') steps.push(`Cubic yards = cubic feet ÷ 27 = ${show(total, 'cuyd', 2)}.`);
    const bags = bagsForVolume(total, bag);
    steps.push(`Bags = ${show(total, bagUnit, system === 'imperial' ? 2 : 0)} ÷ ${show(bag, bagUnit)} per bag = ${num(total / bag, 2)}, rounded up to ${num(bags, 0)} bags.`);

    return {
      primary: [
        countLine(`Bags of ${show(bag, bagUnit)}`, bags, 'bags'),
        system === 'imperial' ? line('Bulk', total, 'cuyd', 2) : line('Bulk', total, 'm3', 2),
      ],
      details: [
        system === 'imperial' ? line('Volume in cubic feet', total, 'cuft', 1) : line('Volume in litres', total, 'L', 0),
        system === 'imperial' ? line('Volume in cubic metres', total, 'm3', 2) : line('Volume in cubic yards', total, 'cuyd', 2),
        line('Area covered', area * quantity, areaUnit(system), 1),
      ],
      steps,
    };
  },
};
