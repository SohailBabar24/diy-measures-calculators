/**
 * Cubic Yard Calculator: volume of a rectangle, circle or triangle area at a
 * given depth, in cubic yards, cubic feet and cubic metres.
 * Sources: geometry, nist-hb44-appc.
 */
import { withExtra } from '../formulas/bulk';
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
import type { CalculatorDefinition, CalculatorResult, ResultLine } from './types';

export const cubicYardCalculator: CalculatorDefinition = {
  id: 'cubic-yard',
  fields: [
    areaShapeField('Shape of the area'),
    ...areaDimensionFields(),
    depthField({
      label: 'Depth or thickness',
      hint: 'For a depth in feet, multiply by 12 (2 ft = 24 in).',
      imperial: '4',
      metric: '10',
      max: 30.48,
    }),
    quantityField(),
    extraField({
      label: 'Extra (optional)',
      hint: 'Leave at 0% for the exact volume. Add extra for spills, uneven ground or settling.',
      defaultValue: '0',
    }),
  ],

  compute(input): CalculatorResult {
    const { numbers, system } = input;
    const quantity = Math.round(numbers.quantity ?? 1);
    const extraPct = numbers.waste ?? 0;
    const depth = numbers.depth ?? 0;
    const vol = volumeUnit(system);
    const { area, steps } = computeShapeArea(input);

    steps.push(`Convert depth to ${system === 'imperial' ? 'feet' : 'metres'}: ${show(depth, smallUnit(system))} = ${show(depth, lengthUnit(system), 3)}.`);
    const each = area * depth;
    steps.push(`Volume of one = area × depth = ${show(area, areaUnit(system))} × ${show(depth, lengthUnit(system), 3)} = ${show(each, vol, 3)}.`);
    const net = each * quantity;
    if (quantity > 1) steps.push(`Multiply by ${quantity}: ${show(each, vol, 3)} × ${quantity} = ${show(net, vol, 3)}.`);
    const total = withExtra(net, extraPct);
    if (extraPct > 0) steps.push(`Add ${num(extraPct, 1)}% extra: ${show(net, vol, 3)} × ${num(1 + extraPct / 100, 3)} = ${show(total, vol, 3)}.`);
    if (system === 'imperial') steps.push(`Cubic yards = cubic feet ÷ 27 = ${show(total, 'cuyd', 2)}.`);
    else steps.push(`Cubic yards = cubic metres ÷ 0.764555 = ${show(total, 'cuyd', 2)}.`);

    const details: ResultLine[] = [
      system === 'imperial' ? line('Cubic feet', total, 'cuft', 2) : line('Litres', total, 'L', 0),
      line('Area covered', area * quantity, areaUnit(system), 2),
    ];
    if (extraPct > 0) details.push(line('Volume before extra', net, system === 'imperial' ? 'cuyd' : 'm3', 2));

    return {
      primary:
        system === 'imperial'
          ? [line('Volume', total, 'cuyd', 2), line('Volume', total, 'm3', 2)]
          : [line('Volume', total, 'm3', 2), line('Volume', total, 'cuyd', 2)],
      details,
      steps,
    };
  },
};
