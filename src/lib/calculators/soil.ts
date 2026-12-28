/**
 * Soil & Topsoil Calculator: volume for a bed or lawn area at a depth, bags of
 * a size the visitor enters, and an approximate weight.
 * Sources: geometry, nist-hb44-appc, nm-emnrd-conversion (topsoil 0.8 tons per
 * cubic yard), nrcs-bulk-density (why soil weight varies).
 */
import { bagsForVolume, weightFromVolume, withExtra } from '../formulas/bulk';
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

/** BLM conversion factor for topsoil (short tons per cubic yard), via NM EMNRD. */
export const TOPSOIL_TONS_PER_CUYD = 0.8;

export const soilCalculator: CalculatorDefinition = {
  id: 'soil',
  fields: [
    areaShapeField('Shape of the bed or area'),
    ...areaDimensionFields({ length: { imperial: '8', metric: '2.4' }, width: { imperial: '4', metric: '1.2' } }),
    depthField({
      label: 'Depth of soil',
      hint: 'For a raised bed, the depth you will fill. For topdressing a lawn, often well under 1 in (2.5 cm).',
      imperial: '12',
      metric: '30',
      max: 1.524,
    }),
    quantityField('Number of identical beds or areas.'),
    extraField({
      label: 'Extra for settling',
      hint: 'Loose soil settles after watering. Our planning default is 10%; change it to suit your soil.',
      defaultValue: '10',
    }),
    {
      kind: 'number',
      name: 'bagSize',
      label: 'Bag size',
      hint: 'The volume printed on the bag you plan to buy.',
      unit: { imperial: 'cuft', metric: 'L' },
      defaultValue: { imperial: '1', metric: '40' },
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
    const bag = numbers.bagSize ?? toBase(1, 'cuft');
    const vol = volumeUnit(system);
    const { area, steps } = computeShapeArea(input);

    const each = area * depth;
    steps.push(`Volume = area × depth = ${show(area, areaUnit(system))} × ${show(depth, smallUnit(system))} (${show(depth, lengthUnit(system), 3)}) = ${show(each, vol, 3)}.`);
    const net = each * quantity;
    if (quantity > 1) steps.push(`Multiply by ${quantity}: ${show(each, vol, 3)} × ${quantity} = ${show(net, vol, 3)}.`);
    const total = withExtra(net, extraPct);
    if (extraPct > 0) steps.push(`Add ${num(extraPct, 1)}% extra: ${show(net, vol, 3)} × ${num(1 + extraPct / 100, 3)} = ${show(total, vol, 3)}.`);
    if (system === 'imperial') steps.push(`Cubic yards = cubic feet ÷ 27 = ${show(total, 'cuyd', 2)}.`);

    const bags = bagsForVolume(total, bag);
    steps.push(`Bags = volume ÷ bag size, rounded up: ${show(total, system === 'imperial' ? 'cuft' : 'L', system === 'imperial' ? 2 : 0)} ÷ ${show(bag, system === 'imperial' ? 'cuft' : 'L')} = ${num(bags, 0)} bags.`);

    const weight = weightFromVolume(total, toBase(TOPSOIL_TONS_PER_CUYD, 'tonPerCuyd'));

    return {
      primary:
        system === 'imperial'
          ? [line('Soil needed', total, 'cuyd', 2), line('Soil needed', total, 'm3', 2)]
          : [line('Soil needed', total, 'm3', 2), line('Soil needed', total, 'cuyd', 2)],
      details: [
        system === 'imperial' ? line('Volume in cubic feet', total, 'cuft', 1) : line('Volume in litres', total, 'L', 0),
        countLine(`Bags of ${show(bag, system === 'imperial' ? 'cuft' : 'L')}`, bags, 'bags'),
        system === 'imperial' ? line('Approximate weight', weight, 'ton', 2) : line('Approximate weight', weight, 't', 2),
        line('Area covered', area * quantity, areaUnit(system), 1),
      ],
      steps,
      notes: [
        `Weight uses ${num(TOPSOIL_TONS_PER_CUYD, 1)} tons per cubic yard, a published average for topsoil. Moist or compacted soil weighs more, so treat it as a rough guide.`,
      ],
    };
  },
};
