/**
 * Concrete Calculator: volume of a slab/footing/wall (rectangle) or round
 * columns/post holes (cylinder), plus an order allowance and bag counts.
 * Also compares bags with a ready-mix truck: the order rounded up to the next
 * quarter yard (or m³), the weight of the bags to carry and a part-load warning.
 * Formulas: src/lib/formulas/concrete.ts. Sources: geometry, quikrete-1101, nrmca-cip8, cemstone-dispatch-2026.
 */
import {
  METRIC_BAGS,
  PART_LOAD_BELOW_M3,
  US_BAGS,
  bagWeightKg,
  bagsNeeded,
  cylinderVolume,
  readyMixOrder,
  rectangularPourVolume,
} from '../formulas/concrete';
import { toBase } from '../units/catalog';
import { countLine, line, num, show } from './result';
import type { CalculatorDefinition, CalculatorResult, ResultLine } from './types';

const RECT = ['slab', 'footing'];
const ROUND = ['column'];

/** Largest dimension accepted: 1,000 ft (304.8 m). Larger pours need an engineer anyway. */
const MAX_LENGTH = 304.8;

export const concreteCalculator: CalculatorDefinition = {
  id: 'concrete',
  fields: [
    {
      kind: 'choice',
      name: 'shape',
      label: 'What are you pouring?',
      defaultValue: 'slab',
      options: [
        { value: 'slab', label: 'Slab, patio or driveway' },
        { value: 'footing', label: 'Footing or wall' },
        { value: 'column', label: 'Round column or post hole' },
      ],
    },
    {
      kind: 'number',
      name: 'length',
      label: 'Length',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '10', metric: '3' },
      required: true,
      allowZero: false,
      max: MAX_LENGTH,
      showWhen: { field: 'shape', values: RECT },
    },
    {
      kind: 'number',
      name: 'width',
      label: 'Width',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '10', metric: '3' },
      required: true,
      allowZero: false,
      max: MAX_LENGTH,
      showWhen: { field: 'shape', values: RECT },
    },
    {
      kind: 'number',
      name: 'thickness',
      label: 'Thickness',
      hint: 'Many patio and walkway slabs are 4 in (10 cm) thick.',
      unit: { imperial: 'in', metric: 'cm' },
      defaultValue: { imperial: '4', metric: '10' },
      required: true,
      allowZero: false,
      max: 3.048,
      showWhen: { field: 'shape', values: ['slab'] },
    },
    {
      kind: 'number',
      name: 'depth',
      label: 'Depth or height',
      hint: 'For a wall, enter its height; for a footing, its depth.',
      unit: { imperial: 'in', metric: 'cm' },
      required: true,
      allowZero: false,
      max: 30.48,
      showWhen: { field: 'shape', values: ['footing'] },
    },
    {
      kind: 'number',
      name: 'diameter',
      label: 'Diameter',
      unit: { imperial: 'in', metric: 'cm' },
      required: true,
      allowZero: false,
      max: 3.048,
      showWhen: { field: 'shape', values: ROUND },
    },
    {
      kind: 'number',
      name: 'height',
      label: 'Height or hole depth',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      required: true,
      allowZero: false,
      max: MAX_LENGTH,
      showWhen: { field: 'shape', values: ROUND },
    },
    {
      kind: 'number',
      name: 'quantity',
      label: 'How many',
      hint: 'Number of identical slabs, footings or holes.',
      unit: { imperial: 'count', metric: 'count' },
      required: true,
      allowZero: false,
      min: 1,
      max: 1000,
      defaultValue: { imperial: '1', metric: '1' },
    },
    {
      kind: 'number',
      name: 'waste',
      label: 'Extra for waste and uneven ground',
      hint: 'The ready-mix industry suggests 4 to 10%.',
      unit: { imperial: 'pct', metric: 'pct' },
      required: true,
      min: 0,
      max: 50,
      defaultValue: { imperial: '10', metric: '10' },
    },
    {
      kind: 'number',
      name: 'customYield',
      label: 'Your bag’s yield (optional)',
      hint: 'Printed on the bag, e.g. 0.6 cu ft for an 80 lb bag or about 14 L for a 30 kg bag. Leave empty to use the common sizes.',
      unit: { imperial: 'cuft', metric: 'L' },
      required: false,
      allowZero: false,
      min: toBase(0.05, 'cuft'),
      max: toBase(5, 'cuft'),
    },
  ],

  compute({ numbers, choices, system }): CalculatorResult {
    const shape = choices.shape ?? 'slab';
    const quantity = Math.round(numbers.quantity ?? 1);
    const wastePct = numbers.waste ?? 0;
    const lenUnit = system === 'imperial' ? 'ft' : 'm';
    const smallUnit = system === 'imperial' ? 'in' : 'cm';
    const volUnit = system === 'imperial' ? 'cuft' : 'm3';
    const steps: string[] = [];

    let each: number;
    if (shape === 'column') {
      const d = numbers.diameter ?? 0;
      const h = numbers.height ?? 0;
      each = cylinderVolume(d, h);
      steps.push(
        `Radius = diameter ÷ 2 = ${show(d, smallUnit)} ÷ 2 = ${show(d / 2, smallUnit)}.`,
        `Volume of one = π × radius² × height = 3.1416 × (${show(d / 2, lenUnit, 3)})² × ${show(h, lenUnit)} = ${show(each, volUnit, 3)}.`,
      );
    } else {
      const l = numbers.length ?? 0;
      const w = numbers.width ?? 0;
      const t = (shape === 'slab' ? numbers.thickness : numbers.depth) ?? 0;
      each = rectangularPourVolume(l, w, t);
      steps.push(
        `Convert ${shape === 'slab' ? 'thickness' : 'depth'} to ${system === 'imperial' ? 'feet' : 'metres'}: ${show(t, smallUnit)} = ${show(t, lenUnit, 3)}.`,
        `Volume of one = length × width × ${shape === 'slab' ? 'thickness' : 'depth'} = ${show(l, lenUnit)} × ${show(w, lenUnit)} × ${show(t, lenUnit, 3)} = ${show(each, volUnit, 3)}.`,
      );
    }

    const net = each * quantity;
    if (quantity > 1) steps.push(`Multiply by ${quantity}: ${show(each, volUnit, 3)} × ${quantity} = ${show(net, volUnit, 3)}.`);
    const total = net * (1 + wastePct / 100);
    steps.push(`Add ${num(wastePct, 0)}% extra: ${show(net, volUnit, 3)} × ${num(1 + wastePct / 100, 3)} = ${show(total, volUnit, 3)}.`);
    if (system === 'imperial') steps.push(`Cubic yards = cubic feet ÷ 27 = ${show(total, 'cuyd', 2)}.`);

    const bags = system === 'imperial' ? US_BAGS : METRIC_BAGS;
    const bagLines: ResultLine[] = bags.map((bag) =>
      countLine(`${bag.label} bags`, bagsNeeded(total, bag), 'bags'),
    );
    const customYield = numbers.customYield;
    if (customYield !== undefined && customYield > 0) {
      const yieldUnit = system === 'imperial' ? 'cuft' : 'L';
      const count = bagsNeeded(total, { label: 'custom', massKg: 0, yieldM3: customYield, published: false });
      bagLines.unshift(countLine(`Your bags (${show(customYield, yieldUnit)} each)`, count, 'bags'));
      steps.push(
        `Your bags: ${show(total, yieldUnit, system === 'imperial' ? 3 : 1)} ÷ ${show(customYield, yieldUnit)} per bag = ${num(count, 0)} bags (rounded up).`,
      );
    }
    const firstBag = bags[0];
    if (firstBag) {
      steps.push(
        `Bags = total volume ÷ bag yield, rounded up: ${show(total, volUnit, 3)} ÷ ${show(firstBag.yieldM3, volUnit, system === 'imperial' ? 2 : 4)} per ${firstBag.label} bag = ${num(bagsNeeded(total, firstBag), 0)} bags.`,
      );
    }

    const primary =
      system === 'imperial'
        ? [line('Concrete needed', total, 'cuyd', 2), line('Concrete needed', total, 'm3', 2)]
        : [line('Concrete needed', total, 'm3', 2), line('Concrete needed', total, 'cuyd', 2)];

    const notes: string[] = [];
    if (system === 'metric') {
      notes.push('Metric bag counts are estimates. Check the yield printed on your bag.');
    }

    // Bags or a truck: ready-mix order, weight of the biggest common bag, part-load warning.
    const order = readyMixOrder(total, system);
    const orderUnit = system === 'imperial' ? 'cuyd' : 'm3';
    const bigBag = bags[0];
    const truckLines: ResultLine[] = [line('Ready-mix to order (rounded up to ¼)', order, orderUnit, 2)];
    if (bigBag) {
      const bigCount = bagsNeeded(total, bigBag);
      const weight = bagWeightKg(bigCount, bigBag);
      truckLines.push(
        system === 'imperial'
          ? line(`Weight of ${num(bigCount, 0)} × ${bigBag.label} bags`, weight, 'ton', 2)
          : line(`Weight of ${num(bigCount, 0)} × ${bigBag.label} bags`, weight, 't', 2),
      );
      steps.push(
        `Ready-mix: ${show(total, orderUnit, 2)} rounded up to the next ¼ = ${show(order, orderUnit, 2)}. Bags instead: ${num(bigCount, 0)} × ${bigBag.label} = ${system === 'imperial' ? show(weight, 'lb', 0) : show(weight, 'kg', 0)} of dry mix to carry and mix.`,
      );
    }
    if (total > 0 && total < PART_LOAD_BELOW_M3) {
      notes.push(
        `This is a small load for a truck (under 6¼ cu yd, about 4.8 m³). Some ready-mix suppliers add a part-load charge below a set volume, so ask for it when you compare the truck price with the bag price.`,
      );
    }

    return {
      primary,
      details: [
        system === 'imperial' ? line('Volume in cubic feet', total, 'cuft', 2) : line('Volume in litres', total, 'L', 0),
        line('Volume before extra', net, system === 'imperial' ? 'cuyd' : 'm3', 2),
        ...bagLines,
        ...truckLines,
      ],
      steps,
      notes,
    };
  },
};
