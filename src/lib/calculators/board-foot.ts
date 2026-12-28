/**
 * Board Foot Calculator: board feet (and cubic metres) of lumber.
 *  - 1 board foot = 144 cubic inches = a board 1 in thick, 12 in wide, 12 in long
 *  - board feet = thickness (in) × width (in) × length (ft) ÷ 12 × number of pieces
 *  - US lumber is priced on NOMINAL sizes (a 2×6 counts as 2 in × 6 in), even
 *    though the actual size is smaller (about 1½ × 5½ in)
 * Sources: uwex-board-foot, vdof-board-foot; nist-hb44-appc for the inch.
 */
import { toBase } from '../units/catalog';
import { line, num, show } from './result';
import type { CalculatorDefinition, CalculatorResult, ResultLine } from './types';

export const BOARD_FOOT = toBase(1, 'boardft');

export const boardFootCalculator: CalculatorDefinition = {
  id: 'board-foot',
  fields: [
    {
      kind: 'number',
      name: 'thickness',
      label: 'Thickness',
      hint: 'For priced US lumber use the nominal size (2 for a 2×6). Use the actual size for the true wood volume.',
      unit: { imperial: 'in', metric: 'mm' },
      defaultValue: { imperial: '2', metric: '50' },
      required: true,
      allowZero: false,
      max: toBase(48, 'in'),
    },
    {
      kind: 'number',
      name: 'width',
      label: 'Width',
      unit: { imperial: 'in', metric: 'mm' },
      defaultValue: { imperial: '6', metric: '150' },
      required: true,
      allowZero: false,
      max: toBase(48, 'in'),
    },
    {
      kind: 'number',
      name: 'length',
      label: 'Length',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '8', metric: '2.4' },
      required: true,
      allowZero: false,
      max: toBase(100, 'ft'),
    },
    {
      kind: 'number',
      name: 'quantity',
      label: 'Number of pieces',
      unit: { imperial: 'count', metric: 'count' },
      defaultValue: { imperial: '1', metric: '1' },
      required: true,
      allowZero: false,
      min: 1,
      max: 100000,
    },
    {
      kind: 'number',
      name: 'price',
      label: 'Price (optional)',
      hint: 'In your own currency: per board foot in imperial, per cubic metre in metric.',
      unit: { imperial: 'perBoardft', metric: 'perM3' },
      required: false,
      min: 0,
      max: toBase(100000, 'perM3'),
    },
  ],

  compute({ numbers, system }): CalculatorResult {
    const steps: string[] = [];
    const t = numbers.thickness ?? 0;
    const w = numbers.width ?? 0;
    const l = numbers.length ?? 0;
    const qty = Math.round(numbers.quantity ?? 1);
    const small = system === 'imperial' ? 'in' : 'mm';
    const len = system === 'imperial' ? 'ft' : 'm';

    const each = t * w * l; // m³
    if (system === 'imperial') {
      steps.push(`Board feet per piece = ${show(t, 'in')} × ${show(w, 'in')} × ${show(l, 'ft')} ÷ 12 = ${num(each / BOARD_FOOT, 3)} board ft.`);
    } else {
      steps.push(`Volume per piece = ${show(t, small)} × ${show(w, small)} × ${show(l, len)} = ${show(each, 'm3', 5)}.`);
      steps.push(`Board feet per piece = ${show(each, 'm3', 5)} ÷ 0.0023597 m³ per board foot = ${num(each / BOARD_FOOT, 3)} board ft.`);
    }
    const total = each * qty;
    if (qty > 1) steps.push(`For ${qty} pieces: × ${qty} = ${num(total / BOARD_FOOT, 3)} board ft (${show(total, 'm3', 4)}).`);

    const details: ResultLine[] = [
      line('Board feet per piece', each, 'boardft', 3),
      line(system === 'imperial' ? 'Cubic feet' : 'Litres', total, system === 'imperial' ? 'cuft' : 'L', system === 'imperial' ? 3 : 1),
    ];
    const price = numbers.price;
    if (price !== undefined && price > 0) {
      const cost = total * price; // price is per m³ in base units
      details.unshift({ label: 'Estimated cost', value: cost, unit: '', decimals: 2 });
      const shown = system === 'imperial' ? price * BOARD_FOOT : price;
      steps.push(`Cost = ${system === 'imperial' ? `${num(total / BOARD_FOOT, 3)} board ft × ${num(shown, 2)} per board ft` : `${show(total, 'm3', 4)} × ${num(shown, 2)} per m³`} = ${num(cost, 2)}.`);
    }

    return {
      primary:
        system === 'imperial'
          ? [line('Total board feet', total, 'boardft', 2), line('Volume', total, 'm3', 4)]
          : [line('Volume', total, 'm3', 4), line('Total board feet', total, 'boardft', 2)],
      details,
      steps,
      notes:
        system === 'imperial'
          ? ['US lumber is usually priced on nominal sizes. Enter actual (measured) sizes only if you need the true wood volume.']
          : ['Metric timber is usually sold by length or by cubic metre. Board feet are shown for comparison with US prices.'],
    };
  },
};
