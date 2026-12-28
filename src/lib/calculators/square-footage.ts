/**
 * Square Footage Calculator: area of a rectangle, circle or triangle, times a
 * number of identical areas, with optional extra and an optional cost estimate.
 * Sources: geometry, nist-hb44-appc.
 */
import { withExtra } from '../formulas/bulk';
import { line, num, show } from './result';
import { areaDimensionFields, areaShapeField, areaUnit, computeShapeArea, extraField, quantityField } from './shared';
import type { CalculatorDefinition, CalculatorResult, ResultLine } from './types';

export const squareFootageCalculator: CalculatorDefinition = {
  id: 'square-footage',
  fields: [
    areaShapeField('Shape of the room or area'),
    ...areaDimensionFields(),
    quantityField('Number of identical rooms or areas. Add different shapes one at a time.'),
    extraField({
      label: 'Extra for cutting and waste',
      hint: 'Leave at 0% for the area alone. Add extra if you are buying flooring or turf; check the product’s own advice.',
      defaultValue: '0',
    }),
    {
      kind: 'number',
      name: 'price',
      label: 'Price per unit of area (optional)',
      hint: 'In your own currency, e.g. the price of flooring per square foot or square metre.',
      unit: { imperial: 'perSqft', metric: 'perM2' },
      required: false,
      allowZero: true,
      min: 0,
      max: 1e6,
    },
  ],

  compute(input): CalculatorResult {
    const { numbers, system } = input;
    const quantity = Math.round(numbers.quantity ?? 1);
    const extraPct = numbers.waste ?? 0;
    const sq = areaUnit(system);
    const { area: each, steps } = computeShapeArea(input);

    const net = each * quantity;
    if (quantity > 1) steps.push(`Multiply by ${quantity}: ${show(each, sq)} × ${quantity} = ${show(net, sq)}.`);
    const total = withExtra(net, extraPct);
    if (extraPct > 0) steps.push(`Add ${num(extraPct, 1)}% extra: ${show(net, sq)} × ${num(1 + extraPct / 100, 3)} = ${show(total, sq)}.`);
    steps.push(
      system === 'imperial'
        ? `Square metres = square feet × 0.092903 = ${show(total, 'm2')}.`
        : `Square feet = square metres × 10.7639 = ${show(total, 'sqft')}.`,
    );

    const details: ResultLine[] = [
      line('Square yards', total, 'sqyd', 2),
      system === 'imperial' ? line('Acres', total, 'acre', 4) : line('Hectares', total, 'ha', 4),
    ];
    if (extraPct > 0) details.push(line('Area before extra', net, sq, 2));

    const price = numbers.price;
    if (price !== undefined && price > 0) {
      const cost = total * price; // price is per m² in base units
      details.push({ label: 'Estimated cost', value: cost, unit: '', decimals: 2 });
      steps.push(`Cost = area × price = ${show(total, sq)} × ${num(system === 'imperial' ? price * 0.09290304 : price, 2)} ${system === 'imperial' ? 'per sq ft' : 'per m²'} = ${num(cost, 2)}.`);
    }

    return {
      primary:
        system === 'imperial'
          ? [line('Total area', total, 'sqft', 2), line('Total area', total, 'm2', 2)]
          : [line('Total area', total, 'm2', 2), line('Total area', total, 'sqft', 2)],
      details,
      steps,
    };
  },
};
