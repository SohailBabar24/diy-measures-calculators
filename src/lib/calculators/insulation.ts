/**
 * Insulation Calculator: bags of blown-in (loose-fill) insulation for an attic,
 * or packages of batts and rolls for walls, floors and ceilings.
 *
 *  Blown-in: bags = area × (1 + extra %) ÷ coverage per bag at the chosen
 *  R-value, rounded up. Loose-fill bags carry a coverage chart (R-value,
 *  thickness, coverage per bag). We use two published example charts:
 *   - Owens Corning PINK blown-in for AttiCat, 27.5 lb bag (oc-atticat-chart):
 *     bags per 1,000 sq ft and thickness needed
 *   - Greenfiber SANCTUARY cellulose, 25 lb bag (greenfiber-sanctuary):
 *     maximum sq ft per bag and initial installed thickness
 *  or the visitor's own bag chart.
 *  Batts/rolls: packages = area × (1 + extra %) ÷ sq ft per package (label;
 *  default 87.18 sq ft = Johns Manville R-19, 15 × 93 in, jm-r19-batts).
 * Target R-values: ENERGY STAR / IECC 2021 table (energystar-r-values).
 * The 5% extra default is OUR planning figure.
 */
import { bagsForVolume, withExtra } from '../formulas/bulk';
import { toBase } from '../units/catalog';
import { countLine, line, num, show } from './result';
import { areaDimensionFields, areaShapeField, areaUnit, computeShapeArea, extraField } from './shared';
import type { CalculatorDefinition, CalculatorResult } from './types';

export const R_VALUES = ['19', '22', '30', '38', '44', '49', '60'] as const;
export type RValue = (typeof R_VALUES)[number];

interface ChartRow {
  /** Coverage of one bag in sq ft. */
  sqftPerBag: number;
  /** Thickness to blow, in inches. */
  inches: number;
}

/** Owens Corning PINK blown-in (AttiCat), 27.5 lb bag: bags per 1,000 sq ft and thickness (in). */
export const OC_FIBERGLASS: Record<RValue, { bagsPer1000: number; inches: number }> = {
  '19': { bagsPer1000: 9, inches: 7 },
  '22': { bagsPer1000: 11, inches: 8 },
  '30': { bagsPer1000: 15, inches: 10.75 },
  '38': { bagsPer1000: 19, inches: 13.5 },
  '44': { bagsPer1000: 23, inches: 15.5 },
  '49': { bagsPer1000: 25, inches: 17 },
  '60': { bagsPer1000: 32, inches: 20.5 },
};

/** Greenfiber SANCTUARY cellulose, 25 lb bag: maximum sq ft per bag and initial installed thickness (in). */
export const GF_CELLULOSE: Record<RValue, ChartRow> = {
  '19': { sqftPerBag: 44.2, inches: 5.7 },
  '22': { sqftPerBag: 38.0, inches: 6.6 },
  '30': { sqftPerBag: 25.9, inches: 8.9 },
  '38': { sqftPerBag: 19.0, inches: 11.2 },
  '44': { sqftPerBag: 15.7, inches: 12.9 },
  '49': { sqftPerBag: 14.1, inches: 14.3 },
  '60': { sqftPerBag: 11.6, inches: 17.3 },
};

/** Chart row for a product and R-value, coverage in sq ft per bag. */
export function chartRow(product: 'fiberglass' | 'cellulose', r: RValue): ChartRow {
  if (product === 'cellulose') return GF_CELLULOSE[r];
  const row = OC_FIBERGLASS[r];
  return { sqftPerBag: 1000 / row.bagsPer1000, inches: row.inches };
}

const BLOWN_CHART = ['fiberglass', 'cellulose'];

export const insulationCalculator: CalculatorDefinition = {
  id: 'insulation',
  fields: [
    {
      kind: 'choice',
      name: 'type',
      label: 'Type of insulation',
      defaultValue: 'fiberglass',
      options: [
        { value: 'fiberglass', label: 'Blown-in fiberglass (attic)' },
        { value: 'cellulose', label: 'Blown-in cellulose (attic)' },
        { value: 'custom', label: 'Blown-in, from my bag’s chart' },
        { value: 'batts', label: 'Batts or rolls' },
      ],
    },
    areaShapeField('Shape of the attic floor, wall or ceiling'),
    ...areaDimensionFields({ length: { imperial: '40', metric: '12' }, width: { imperial: '25', metric: '8' } }),
    {
      kind: 'choice',
      name: 'rValue',
      label: 'R-value to add',
      hint: 'ENERGY STAR recommends R-49 to R-60 for an uninsulated attic in most of the US. If some insulation is already there, choose the amount to add.',
      defaultValue: '49',
      options: R_VALUES.map((r) => ({ value: r, label: `R-${r}` })),
      showWhen: { field: 'type', values: BLOWN_CHART },
    },
    {
      kind: 'number',
      name: 'bagCoverage',
      label: 'Coverage per bag at your R-value',
      hint: 'From the coverage chart printed on the bag (“maximum net coverage” for the R-value you want).',
      unit: { imperial: 'sqft', metric: 'm2' },
      defaultValue: { imperial: '40', metric: '3.7' },
      required: true,
      allowZero: false,
      min: toBase(1, 'sqft'),
      max: toBase(1000, 'sqft'),
      showWhen: { field: 'type', values: ['custom'] },
    },
    {
      kind: 'number',
      name: 'packCoverage',
      label: 'Coverage per package',
      hint: 'Printed on the package. A bag of Johns Manville R-19 batts, 15 × 93 in, covers 87.18 sq ft (8.1 m²).',
      unit: { imperial: 'sqft', metric: 'm2' },
      defaultValue: { imperial: '87.18', metric: '8.1' },
      required: true,
      allowZero: false,
      min: toBase(1, 'sqft'),
      max: toBase(2000, 'sqft'),
      showWhen: { field: 'type', values: ['batts'] },
    },
    extraField({
      label: 'Extra',
      hint: 'Our planning default is 5%, for cuts, gaps and uneven depth. The bag chart already gives the minimum needed.',
      defaultValue: '5',
    }),
  ],

  compute(input): CalculatorResult {
    const { numbers, choices, system } = input;
    const sq = areaUnit(system);
    const type = choices.type ?? 'fiberglass';
    const extraPct = numbers.waste ?? 0;
    const { area, steps } = computeShapeArea(input);
    const total = withExtra(area, extraPct);
    if (extraPct > 0) steps.push(`Add ${num(extraPct, 1)}% extra: ${show(area, sq)} × ${num(1 + extraPct / 100, 3)} = ${show(total, sq)}.`);

    if (type === 'batts') {
      const pack = numbers.packCoverage ?? 0;
      const packs = bagsForVolume(total, pack);
      steps.push(`Packages = ${show(total, sq)} ÷ ${show(pack, sq)} per package = ${num(total / pack, 2)}, rounded up to ${num(packs, 0)}.`);
      return {
        primary: [countLine('Packages of batts or rolls', packs, 'packages')],
        details: [line('Area to insulate', area, sq, 1), line('Area including extra', total, sq, 1), countLine('Packages without extra', bagsForVolume(area, pack), 'packages')],
        steps,
        notes: [
          'Batts are sized to fit between studs or joists, and the package coverage already allows for that. Choose the width that matches your framing (15 in for 16 in centres, 23 in for 24 in centres).',
        ],
      };
    }

    let coverage: number;
    let inches: number | undefined;
    const r = (R_VALUES as readonly string[]).includes(choices.rValue ?? '') ? (choices.rValue as RValue) : '49';
    if (type === 'custom') {
      coverage = numbers.bagCoverage ?? 0;
      steps.push(`Coverage from your bag’s chart: ${show(coverage, sq)} per bag.`);
    } else {
      const row = chartRow(type === 'cellulose' ? 'cellulose' : 'fiberglass', r);
      coverage = toBase(row.sqftPerBag, 'sqft');
      inches = row.inches;
      steps.push(
        type === 'cellulose'
          ? `Greenfiber’s chart for R-${r} cellulose: up to ${num(row.sqftPerBag, 1)} sq ft per 25 lb bag${system === 'metric' ? ` = ${show(coverage, 'm2', 2)}` : ''}, blown ${num(row.inches, 1)} in thick.`
          : `Owens Corning’s chart for R-${r} fiberglass: ${num(OC_FIBERGLASS[r].bagsPer1000, 0)} bags per 1,000 sq ft = ${num(row.sqftPerBag, 2)} sq ft per 27.5 lb bag${system === 'metric' ? ` = ${show(coverage, 'm2', 2)}` : ''}, blown ${num(row.inches, 2)} in thick.`,
      );
    }
    const bags = bagsForVolume(total, coverage);
    steps.push(`Bags = ${show(total, sq)} ÷ ${show(coverage, sq, 2)} per bag = ${num(total / coverage, 2)}, rounded up to ${num(bags, 0)} bags.`);
    const primary = [countLine('Bags of blown-in insulation', bags, 'bags')];
    if (inches !== undefined) primary.push(line('Depth to blow', toBase(inches, 'in'), system === 'imperial' ? 'in' : 'cm', 1));
    return {
      primary,
      details: [
        line('Area to insulate', area, sq, 1),
        line('Coverage per bag', coverage, sq, 2),
        countLine('Bags without extra', bagsForVolume(area, coverage), 'bags'),
      ],
      steps,
      notes: [
        type === 'custom'
          ? 'Use the coverage for the R-value you want from your own bag. Charts differ between products, even of the same type.'
          : 'Coverage and depth come from one manufacturer’s published chart. Other products differ, so check the chart on the bag you buy, or choose “from my bag’s chart”.',
        'Seal air leaks and keep insulation back from recessed lights, chimneys and flues as the manufacturer says, and keep soffit vents clear before blowing.',
      ],
    };
  },
};
