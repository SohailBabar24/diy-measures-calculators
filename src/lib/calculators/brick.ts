/**
 * Brick & Mortar Calculator: bricks and mortar for a brick wall (veneer, garden
 * wall or a double-thick wall).
 *
 *   - wall area = length × height − openings
 *   - bricks per area: Brick Industry Association Technical Note 10, Table 4
 *     (bia-tn10), e.g. modular brick 675 per 100 sq ft, or for your own size
 *     1 ÷ (nominal length × nominal height), where nominal = brick + one joint.
 *     A UK standard brick is 215 × 65 mm with a 10 mm joint (wienerberger-brick-size),
 *     so 1 ÷ (0.225 × 0.075 m) = 59.3 per m².
 *   - bricks = wall area × wythes × (1 + extra %) × bricks per area, rounded up.
 *     BIA adds at least 5% for breakage and waste.
 *   - mortar bags = bricks ÷ bricks per bag, rounded up; QUIKRETE: one 80 lb bag
 *     lays up to 37 standard bricks (quikrete-1102)
 *   - mortar volume (BIA sizes only) = bricks ÷ 1000 × cu ft per 1000 brick
 *     (3/8 in joints, Table 4); BIA adds 15–25% for mortar waste.
 */
import { bagsForVolume, withExtra } from '../formulas/bulk';
import { unitsNeeded } from '../units';
import { toBase } from '../units/catalog';
import { countLine, line, num, show } from './result';
import { MAX_PLAN_LENGTH, areaUnit, extraField, lengthUnit } from './shared';
import type { CalculatorDefinition, CalculatorResult } from './types';

/** QUIKRETE Mortar Mix / Mason Mix: one 80 lb bag lays up to 37 standard bricks. */
export const BRICKS_PER_80LB_BAG = 37;

export interface BrickType {
  label: string;
  /** Bricks per 100 sq ft of wall, one wythe (BIA TN10 Table 4). */
  per100sqft?: number;
  /** Cubic feet of mortar per 1000 brick with 3/8 in joints (BIA TN10 Table 4). */
  mortarCuFtPer1000?: number;
  /** Nominal face (brick + one joint) in base units (m), for sizes not in BIA's table. */
  face?: { length: number; height: number };
}

/** Brick sizes, from BIA Technical Note 10 Table 4 and the UK standard brick. */
export const BRICK_TYPES: Record<string, BrickType> = {
  modular: { label: 'Modular (US), 3 5/8 × 2 1/4 × 7 5/8 in', per100sqft: 675, mortarCuFtPer1000: 8.1 },
  standard: { label: 'Standard (US), 3 5/8 × 2 1/4 × 8 in', per100sqft: 655, mortarCuFtPer1000: 14.5 },
  queen: { label: 'Queen, about 3 × 2 3/4 × 8 in', per100sqft: 550, mortarCuFtPer1000: 12.2 },
  king: { label: 'King, about 3 × 2 3/4 × 9 3/4 in', per100sqft: 455, mortarCuFtPer1000: 14.2 },
  engineer: { label: 'Engineer modular, 4 × 3 1/5 × 8 in nominal', per100sqft: 563, mortarCuFtPer1000: 8.5 },
  utility: { label: 'Utility, 4 × 4 × 12 in nominal', per100sqft: 300, mortarCuFtPer1000: 12.3 },
  uk: { label: 'UK / metric, 215 × 65 mm (10 mm joints)', face: { length: 0.225, height: 0.075 } },
  custom: { label: 'Other size (enter it)' },
};

const CUSTOM = ['custom'];

/** Wall area one brick covers, in m², for a type (custom uses the entered size). */
export function brickFace(type: BrickType, length = 0, height = 0): number {
  if (type.per100sqft) return toBase(100, 'sqft') / type.per100sqft;
  if (type.face) return type.face.length * type.face.height;
  return length * height;
}

export const brickCalculator: CalculatorDefinition = {
  id: 'brick',
  fields: [
    {
      kind: 'number',
      name: 'length',
      label: 'Wall length',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '20', metric: '6' },
      required: true,
      allowZero: false,
      max: MAX_PLAN_LENGTH,
    },
    {
      kind: 'number',
      name: 'height',
      label: 'Wall height',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '3', metric: '1' },
      required: true,
      allowZero: false,
      max: toBase(40, 'ft'),
    },
    {
      kind: 'number',
      name: 'openings',
      label: 'Doors and windows to leave out (optional)',
      hint: 'Total area of openings in the wall. Leave empty if there are none.',
      unit: { imperial: 'sqft', metric: 'm2' },
      required: false,
      allowZero: true,
      min: 0,
      max: toBase(10000, 'sqft'),
    },
    {
      kind: 'choice',
      name: 'brickType',
      label: 'Brick size',
      defaultValue: 'modular',
      options: Object.entries(BRICK_TYPES).map(([value, t]) => ({ value, label: t.label })),
    },
    {
      kind: 'number',
      name: 'brickLength',
      label: 'Brick length plus one joint',
      hint: 'For example a 7 5/8 in brick with a 3/8 in joint is 8 in; a 215 mm brick with a 10 mm joint is 22.5 cm.',
      unit: { imperial: 'in', metric: 'cm' },
      defaultValue: { imperial: '8', metric: '22.5' },
      required: true,
      allowZero: false,
      min: toBase(1, 'in'),
      max: toBase(24, 'in'),
      showWhen: { field: 'brickType', values: CUSTOM },
    },
    {
      kind: 'number',
      name: 'brickHeight',
      label: 'Brick height plus one joint',
      hint: 'For example a 2 1/4 in brick with a 3/8 in joint is 2.625 in; a 65 mm brick with a 10 mm joint is 7.5 cm.',
      unit: { imperial: 'in', metric: 'cm' },
      defaultValue: { imperial: '2.625', metric: '7.5' },
      required: true,
      allowZero: false,
      min: toBase(1, 'in'),
      max: toBase(16, 'in'),
      showWhen: { field: 'brickType', values: CUSTOM },
    },
    {
      kind: 'choice',
      name: 'wythes',
      label: 'Wall thickness',
      defaultValue: '1',
      options: [
        { value: '1', label: 'One brick thick (single wythe, veneer)' },
        { value: '2', label: 'Two bricks thick (double wythe)' },
      ],
    },
    {
      kind: 'number',
      name: 'perBag',
      label: 'Bricks per bag of mortar',
      hint: 'QUIKRETE says one 80 lb (36.2 kg) bag of Mortar Mix lays up to 37 standard bricks. Use the figure on your bag.',
      unit: { imperial: 'count', metric: 'count' },
      defaultValue: { imperial: '37', metric: '37' },
      required: true,
      allowZero: false,
      min: 1,
      max: 500,
    },
    extraField({
      label: 'Extra for cuts and breakage',
      hint: 'The Brick Industry Association adds at least 5%. Use more for many corners, cuts or patterns.',
      defaultValue: '5',
    }),
  ],

  compute(input): CalculatorResult {
    const { numbers, choices, system } = input;
    const len = lengthUnit(system);
    const sq = areaUnit(system);
    const L = numbers.length ?? 0;
    const H = numbers.height ?? 0;
    const extraPct = numbers.waste ?? 0;
    const typeId = choices.brickType ?? 'modular';
    const type = BRICK_TYPES[typeId] ?? BRICK_TYPES.modular!;
    const wythes = choices.wythes === '2' ? 2 : 1;
    const steps: string[] = [];

    const gross = L * H;
    const openings = Math.min(numbers.openings ?? 0, gross);
    const net = gross - openings;
    steps.push(`Wall area = ${show(L, len)} × ${show(H, len)} = ${show(gross, sq)}.`);
    if (openings > 0) steps.push(`Minus openings: ${show(gross, sq)} − ${show(openings, sq)} = ${show(net, sq)}.`);

    const face = brickFace(type, numbers.brickLength, numbers.brickHeight);
    const perUnitArea = system === 'imperial' ? toBase(1, 'sqft') / face : 1 / face;
    if (type.per100sqft) {
      steps.push(`${type.label.split(',')[0]} brick: ${num(type.per100sqft, 0)} bricks per 100 sq ft of wall (BIA Technical Note 10)${system === 'metric' ? ` = ${num(perUnitArea, 2)} per m²` : ''}.`);
    } else {
      const small = system === 'imperial' ? 'in' : 'cm';
      const fl = type.face ? type.face.length : numbers.brickLength ?? 0;
      const fh = type.face ? type.face.height : numbers.brickHeight ?? 0;
      steps.push(`One brick with its joint covers ${show(fl, small, 3)} × ${show(fh, small, 3)}, so ${num(perUnitArea, 2)} bricks per ${system === 'imperial' ? 'sq ft' : 'm²'}.`);
    }

    const area = net * wythes;
    if (wythes === 2) steps.push(`Two bricks thick: ${show(net, sq)} × 2 = ${show(area, sq)} of brick face.`);
    const total = withExtra(area, extraPct);
    if (extraPct > 0) steps.push(`Add ${num(extraPct, 1)}% extra: ${show(area, sq)} × ${num(1 + extraPct / 100, 3)} = ${show(total, sq)}.`);
    const bricks = bagsForVolume(total, face);
    steps.push(`Bricks = ${show(total, sq)} × ${num(perUnitArea, 4)} per ${system === 'imperial' ? 'sq ft' : 'm²'} = ${num(total / face, 2)}, rounded up to ${num(bricks, 0)} bricks.`);

    const perBag = Math.round(numbers.perBag ?? BRICKS_PER_80LB_BAG);
    const bags = unitsNeeded(bricks, perBag);
    steps.push(`Mortar = ${num(bricks, 0)} bricks ÷ ${num(perBag, 0)} bricks per bag = ${num(bricks / perBag, 2)}, rounded up to ${num(bags, 0)} bags.`);

    const netBricks = area / face;
    const details = [
      line('Wall area to build', net, sq, 1),
      countLine('Bricks without extra', Math.ceil(netBricks - 1e-9), 'bricks'),
      {
        label: system === 'imperial' ? 'Bricks per sq ft (one wythe)' : 'Bricks per m² (one wythe)',
        value: perUnitArea,
        unit: 'bricks',
        decimals: 2,
      },
    ];
    if (type.mortarCuFtPer1000) {
      const mortar = toBase((netBricks / 1000) * type.mortarCuFtPer1000, 'cuft');
      details.push(line('Mortar volume, 3/8 in joints, no waste (BIA)', mortar, system === 'imperial' ? 'cuft' : 'm3', 2));
      steps.push(`Mortar volume (BIA): ${num(netBricks, 1)} bricks ÷ 1000 × ${num(type.mortarCuFtPer1000, 1)} cu ft = ${show(mortar, 'cuft', 2)}${system === 'metric' ? ` = ${show(mortar, 'm3', 3)}` : ''}, before 15–25% mortar waste.`);
    }
    return {
      primary: [countLine('Bricks', bricks, 'bricks'), countLine('Mortar', bags, 'bags')],
      details,
      steps,
      notes: [
        'Mortar bags use QUIKRETE’s “up to” yield for 80 lb bags. The Brick Industry Association adds 15 to 25% to net mortar for waste, so many builders buy a spare bag or two.',
        'Wall ties, flashing, lintels, the footing and any cavity insulation are not included. Load-bearing and tall walls must follow your local building code.',
      ],
    };
  },
};
