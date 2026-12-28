/**
 * Rebar Calculator: how many bars of rebar to buy for a rectangular slab with a
 * grid of bars running both ways, the total length and the weight of steel.
 *
 *   - grid = slab size − 2 × edge clearance (each direction)
 *   - bars in one direction = ⌈grid width ÷ spacing⌉ + 1, so no gap is wider
 *     than the spacing; each bar is as long as the other side of the grid
 *   - a bar that fits in one stock bar is cut from it (as many as fit per stock
 *     bar); a longer run is joined from ⌈(run − lap) ÷ (stock − lap)⌉ pieces,
 *     each joint overlapping by the lap length
 *   - weight = length × nominal weight per foot for the bar size (#3 0.376,
 *     #4 0.668, #5 1.043, #6 1.502, #7 2.044, #8 2.670 lb/ft; ncdot-rebar-table)
 *
 * This counts material for a layout the visitor already has. It does not choose
 * bar size, spacing, cover or lap length: those come from the plans or local code.
 */
import { unitsNeeded } from '../units';
import { toBase } from '../units/catalog';
import { countLine, line, num, show } from './result';
import { MAX_PLAN_LENGTH, extraField, lengthUnit, smallUnit } from './shared';
import type { CalculatorDefinition, CalculatorResult } from './types';

/** 1 lb/ft in kg/m (0.45359237 kg ÷ 0.3048 m). */
export const KG_PER_M_PER_LB_PER_FT = 0.45359237 / 0.3048;

export interface BarSize {
  label: string;
  /** Nominal diameter in inches. */
  diameterIn: number;
  /** Nominal weight in lb per foot (NCDOT Structure Design Manual, Figure 10-1). */
  lbPerFt: number;
}

/** US bar sizes #3 to #8 with their soft-metric names (ASTM A615/A615M). */
export const BAR_SIZES: Record<string, BarSize> = {
  '3': { label: '#3 (3/8 in, metric #10)', diameterIn: 0.375, lbPerFt: 0.376 },
  '4': { label: '#4 (1/2 in, metric #13)', diameterIn: 0.5, lbPerFt: 0.668 },
  '5': { label: '#5 (5/8 in, metric #16)', diameterIn: 0.625, lbPerFt: 1.043 },
  '6': { label: '#6 (3/4 in, metric #19)', diameterIn: 0.75, lbPerFt: 1.502 },
  '7': { label: '#7 (7/8 in, metric #22)', diameterIn: 0.875, lbPerFt: 2.044 },
  '8': { label: '#8 (1 in, metric #25)', diameterIn: 1, lbPerFt: 2.67 },
};

/** Weight of one metre of bar, in kg. */
export function kgPerMetre(size: BarSize): number {
  return size.lbPerFt * KG_PER_M_PER_LB_PER_FT;
}

/** Bars needed across a grid `width` (m) at `spacing` (m): ⌈width ÷ spacing⌉ + 1. */
export function barsAcross(width: number, spacing: number): number {
  if (width <= 0 || spacing <= 0) return 0;
  return Math.ceil(width / spacing - 1e-9) + 1;
}

export interface RunPlan {
  /** Pieces of stock bar joined end to end for one run (1 when the run fits). */
  pieces: number;
  /** Length of one run including lap overlaps (m). */
  lengthWithLaps: number;
  /** Stock bars to buy for `count` runs. */
  stockBars: number;
}

/** Stock bars for `count` runs of `run` m, from bars `stock` m long joined with `lap` m overlaps. */
export function planRuns(count: number, run: number, stock: number, lap: number): RunPlan {
  if (count <= 0 || run <= 0) return { pieces: 0, lengthWithLaps: 0, stockBars: 0 };
  if (run <= stock + 1e-9) {
    const perStock = Math.max(1, Math.floor(stock / run + 1e-9));
    return { pieces: 1, lengthWithLaps: run, stockBars: Math.ceil(count / perStock - 1e-9) };
  }
  const pieces = Math.ceil((run - lap) / (stock - lap) - 1e-9);
  return { pieces, lengthWithLaps: run + (pieces - 1) * lap, stockBars: count * pieces };
}

export const rebarCalculator: CalculatorDefinition = {
  id: 'rebar',
  fields: [
    {
      kind: 'number',
      name: 'length',
      label: 'Slab length',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '20', metric: '6' },
      required: true,
      allowZero: false,
      max: MAX_PLAN_LENGTH,
    },
    {
      kind: 'number',
      name: 'width',
      label: 'Slab width',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '20', metric: '6' },
      required: true,
      allowZero: false,
      max: MAX_PLAN_LENGTH,
    },
    {
      kind: 'number',
      name: 'spacing',
      label: 'Bar spacing, center to center',
      hint: 'The same both ways. Use the spacing on your plans or required by your local code.',
      unit: { imperial: 'in', metric: 'cm' },
      defaultValue: { imperial: '12', metric: '30' },
      required: true,
      allowZero: false,
      min: toBase(2, 'in'),
      max: toBase(48, 'in'),
    },
    {
      kind: 'number',
      name: 'cover',
      label: 'Edge clearance',
      hint: 'Distance from each edge of the slab to the nearest bar.',
      unit: { imperial: 'in', metric: 'cm' },
      defaultValue: { imperial: '3', metric: '7.5' },
      required: true,
      allowZero: true,
      min: 0,
      max: toBase(12, 'in'),
    },
    {
      kind: 'choice',
      name: 'barSize',
      label: 'Bar size',
      defaultValue: '4',
      options: Object.entries(BAR_SIZES).map(([value, s]) => ({ value, label: s.label })),
    },
    {
      kind: 'number',
      name: 'stock',
      label: 'Length of the bars you buy',
      hint: 'Rebar is commonly sold in 10 ft and 20 ft lengths, or 6 m and 12 m.',
      unit: { imperial: 'ft', metric: 'm' },
      defaultValue: { imperial: '20', metric: '6' },
      required: true,
      allowZero: false,
      min: toBase(2, 'ft'),
      max: toBase(60, 'ft'),
    },
    {
      kind: 'number',
      name: 'lap',
      label: 'Lap length where bars are joined',
      hint: 'Only used when the slab is longer than one bar. Take the lap length from your plans or code.',
      unit: { imperial: 'in', metric: 'cm' },
      defaultValue: { imperial: '0', metric: '0' },
      required: true,
      allowZero: true,
      min: 0,
      max: toBase(120, 'in'),
    },
    extraField({
      label: 'Extra bars',
      hint: 'Optional spares for mistakes or offcuts. Leave at 0% for the exact count.',
      defaultValue: '0',
    }),
  ],

  compute(input): CalculatorResult {
    const { numbers, choices, system } = input;
    const len = lengthUnit(system);
    const small = smallUnit(system);
    const L = numbers.length ?? 0;
    const W = numbers.width ?? 0;
    const S = numbers.spacing ?? toBase(12, 'in');
    const C = numbers.cover ?? 0;
    const stock = numbers.stock ?? toBase(20, 'ft');
    const lap = numbers.lap ?? 0;
    const extraPct = numbers.waste ?? 0;
    const size = BAR_SIZES[choices.barSize ?? '4'] ?? BAR_SIZES['4']!;
    const wPerM = kgPerMetre(size);
    const weightUnit = system === 'imperial' ? 'lb' : 'kg';
    const steps: string[] = [];
    const notes: string[] = [];

    const gridL = L - 2 * C;
    const gridW = W - 2 * C;
    if (gridL <= 0 || gridW <= 0) {
      return {
        primary: [countLine('Bars to buy', 0, 'bars')],
        details: [],
        steps: [`The edge clearance (${show(C, small)} on each side) leaves no room for bars in a ${show(L, len)} × ${show(W, len)} slab.`],
        notes: ['Make the edge clearance smaller than half of the slab’s shorter side.'],
      };
    }
    if (lap >= stock) {
      return {
        primary: [countLine('Bars to buy', 0, 'bars')],
        details: [],
        steps: [`A lap of ${show(lap, small)} is as long as the ${show(stock, len)} bars, so bars cannot be joined.`],
        notes: ['Enter a lap length shorter than the bars you buy.'],
      };
    }

    steps.push(`Grid = slab minus ${show(C, small)} at each edge: ${show(L, len)} − ${show(2 * C, small)} = ${show(gridL, len)} long, ${show(W, len)} − ${show(2 * C, small)} = ${show(gridW, len)} wide.`);

    const nLong = barsAcross(gridW, S);
    const nShort = barsAcross(gridL, S);
    steps.push(`Bars running the length: ${show(gridW, small, 1)} ÷ ${show(S, small)} = ${num(gridW / S, 2)}, rounded up to ${num(nLong - 1, 0)} spaces + 1 = ${num(nLong, 0)} bars, each ${show(gridL, len)} long.`);
    steps.push(`Bars running the width: ${show(gridL, small, 1)} ÷ ${show(S, small)} = ${num(gridL / S, 2)}, rounded up to ${num(nShort - 1, 0)} spaces + 1 = ${num(nShort, 0)} bars, each ${show(gridW, len)} long.`);

    const runs = [
      { count: nLong, run: gridL, name: 'length' },
      { count: nShort, run: gridW, name: 'width' },
    ];
    let stockBars = 0;
    let totalLength = 0;
    for (const r of runs) {
      const plan = planRuns(r.count, r.run, stock, lap);
      stockBars += plan.stockBars;
      totalLength += r.count * plan.lengthWithLaps;
      if (plan.pieces > 1) {
        steps.push(`A ${show(r.run, len)} run is longer than one ${show(stock, len)} bar: (${show(r.run, len)} − ${show(lap, small)} lap) ÷ (${show(stock, len)} − ${show(lap, small)}) rounded up = ${num(plan.pieces, 0)} pieces per run, so ${num(r.count, 0)} × ${num(plan.pieces, 0)} = ${num(plan.stockBars, 0)} bars for the ${r.name} direction.`);
        if (lap === 0) notes.push(`Bars in the ${r.name} direction have to be joined. Enter the lap length from your plans so the overlap is counted.`);
      } else {
        const perStock = Math.floor(stock / r.run + 1e-9);
        steps.push(
          perStock > 1
            ? `${num(perStock, 0)} pieces of ${show(r.run, len)} can be cut from each ${show(stock, len)} bar, so ${num(r.count, 0)} pieces need ${num(plan.stockBars, 0)} bars for the ${r.name} direction.`
            : `Each ${show(r.run, len)} piece is cut from one ${show(stock, len)} bar: ${num(plan.stockBars, 0)} bars for the ${r.name} direction.`,
        );
      }
    }

    const buy = extraPct > 0 ? unitsNeeded(stockBars * (1 + extraPct / 100), 1) : stockBars;
    if (extraPct > 0) steps.push(`Add ${num(extraPct, 1)}% extra: ${num(stockBars, 0)} × ${num(1 + extraPct / 100, 3)} = ${num(stockBars * (1 + extraPct / 100), 2)}, rounded up to ${num(buy, 0)} bars.`);
    else steps.push(`Bars to buy: ${num(stockBars, 0)} bars of ${show(stock, len)}.`);

    const weight = totalLength * wPerM;
    const perLen = system === 'imperial' ? `${num(size.lbPerFt, 3)} lb per ft` : `${num(wPerM, 3)} kg per m`;
    steps.push(`Total length in the grid = ${show(totalLength, len, 1)}. Weight = ${show(totalLength, len, 1)} × ${perLen} (${size.label.split(' ')[0]}) = ${show(weight, weightUnit, 1)}.`);

    return {
      primary: [countLine(`Bars to buy (${show(stock, len)} long)`, buy, 'bars'), line('Weight of rebar in the grid', weight, weightUnit, 0)],
      details: [
        line('Total length of rebar in the grid', totalLength, len, 1),
        countLine('Bars running the length', nLong, 'bars'),
        countLine('Bars running the width', nShort, 'bars'),
        countLine('Crossings to tie', nLong * nShort, 'ties'),
        line('Weight of the bars you buy', buy * stock * wPerM, weightUnit, 0),
      ],
      steps,
      notes: [
        ...notes,
        'This counts the bars for the layout you enter. Bar size, spacing, edge clearance and lap length come from your plans or local building code, not from this calculator.',
        'Chairs or supports, tie wire, bent bars at edges and extra bars around openings are not included.',
      ],
    };
  },
};
