/**
 * Drywall Calculator: sheets of drywall (gypsum board) for the walls and
 * ceiling of a room or a single wall, plus joint compound (mud) and tape.
 *
 *  - area = walls (perimeter × height) + ceiling (optional) − doors − windows
 *  - sheets = area × (1 + extra %) ÷ sheet area, rounded up
 *  - joint compound ≈ 9.4 US gal per 1,000 sq ft of panels (38.3 L per 100 m²),
 *    USG Sheetrock Plus 3 / Total Lite data sheets (usg-plus3)
 *  - paper tape ≈ 370 ft per 1,000 sq ft (121.4 m per 100 m²), USG (usg-joint-tape)
 * Door and window sizes are the same assumptions as the Paint Calculator.
 * The 10% extra default is OUR planning figure for offcuts and breakage.
 */
import { bagsForVolume, withExtra } from '../formulas/bulk';
import { unitsNeeded } from '../units';
import { toBase } from '../units/catalog';
import { DOOR_AREA, WINDOW_AREA } from './paint';
import { countLine, line, num, show } from './result';
import { extraField } from './shared';
import type { CalculatorDefinition, CalculatorResult } from './types';

/** USG: about 9.4 US gallons of joint compound per 1,000 sq ft of gypsum panels (m³ per m²). */
export const MUD_PER_AREA = toBase(9.4, 'gal') / toBase(1000, 'sqft');
/** USG: about 370 ft of paper joint tape per 1,000 sq ft of gypsum panels (m per m²). */
export const TAPE_PER_AREA = toBase(370, 'ft') / toBase(1000, 'sqft');

/** Sheet sizes offered, as width × length in their own units. */
export const SHEETS: Record<string, { label: string; area: number }> = {
  '4x8': { label: '4 × 8 ft', area: toBase(32, 'sqft') },
  '4x10': { label: '4 × 10 ft', area: toBase(40, 'sqft') },
  '4x12': { label: '4 × 12 ft', area: toBase(48, 'sqft') },
  '1200x2400': { label: '1200 × 2400 mm', area: 1.2 * 2.4 },
  '1200x2700': { label: '1200 × 2700 mm', area: 1.2 * 2.7 },
  '1200x3000': { label: '1200 × 3000 mm', area: 1.2 * 3.0 },
};

const ROOM = ['room'];

export const drywallCalculator: CalculatorDefinition = {
  id: 'drywall',
  fields: [
    {
      kind: 'choice',
      name: 'surface',
      label: 'What are you covering?',
      defaultValue: 'room',
      options: [
        { value: 'room', label: 'All four walls of a room' },
        { value: 'wall', label: 'One wall or a single area' },
      ],
    },
    {
      kind: 'number',
      name: 'length',
      label: 'Room length',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '12', metric: '4' },
      required: true,
      allowZero: false,
      max: 100,
      showWhen: { field: 'surface', values: ROOM },
    },
    {
      kind: 'number',
      name: 'width',
      label: 'Room width',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '10', metric: '3' },
      required: true,
      allowZero: false,
      max: 100,
      showWhen: { field: 'surface', values: ROOM },
    },
    {
      kind: 'number',
      name: 'wallWidth',
      label: 'Wall width',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      required: true,
      allowZero: false,
      max: 100,
      showWhen: { field: 'surface', values: ['wall'] },
    },
    {
      kind: 'number',
      name: 'height',
      label: 'Wall height',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '8', metric: '2.4' },
      required: true,
      allowZero: false,
      max: 30,
    },
    {
      kind: 'choice',
      name: 'ceiling',
      label: 'Drywall the ceiling too?',
      defaultValue: 'yes',
      options: [
        { value: 'yes', label: 'Yes, walls and ceiling' },
        { value: 'no', label: 'No, walls only' },
      ],
      showWhen: { field: 'surface', values: ROOM },
    },
    {
      kind: 'number',
      name: 'doors',
      label: 'Doors',
      hint: 'Each counts as 36 × 80 in (about 0.9 × 2 m).',
      unit: { imperial: 'count', metric: 'count' },
      defaultValue: { imperial: '1', metric: '1' },
      required: true,
      min: 0,
      max: 50,
    },
    {
      kind: 'number',
      name: 'windows',
      label: 'Windows',
      hint: 'Each counts as 3 × 5 ft (about 0.9 × 1.5 m).',
      unit: { imperial: 'count', metric: 'count' },
      defaultValue: { imperial: '1', metric: '1' },
      required: true,
      min: 0,
      max: 50,
    },
    {
      kind: 'choice',
      name: 'sheet',
      label: 'Sheet size',
      hint: 'Longer sheets mean fewer joints to tape. Choose a size you can carry and fit through the door.',
      defaultValue: '4x8',
      options: Object.entries(SHEETS).map(([value, s]) => ({ value, label: s.label })),
    },
    extraField({
      label: 'Extra for offcuts and breakage',
      hint: 'Our planning default is 10%. Use more for rooms with many corners, angles or openings.',
      defaultValue: '10',
    }),
    {
      kind: 'number',
      name: 'bucket',
      label: 'Joint compound bucket size',
      hint: 'Printed on the bucket or carton.',
      unit: { imperial: 'gal', metric: 'L' },
      defaultValue: { imperial: '4.5', metric: '17' },
      required: true,
      allowZero: false,
      min: toBase(0.25, 'gal'),
      max: toBase(10, 'gal'),
    },
  ],

  compute({ numbers, choices, system }): CalculatorResult {
    const imperial = system === 'imperial';
    const sq = imperial ? 'sqft' : 'm2';
    const len = imperial ? 'ft' : 'm';
    const vol = imperial ? 'gal' : 'L';
    const steps: string[] = [];
    const h = numbers.height ?? 0;

    let walls: number;
    let ceiling = 0;
    if ((choices.surface ?? 'room') === 'wall') {
      const w = numbers.wallWidth ?? 0;
      walls = w * h;
      steps.push(`Wall area = width × height = ${show(w, len)} × ${show(h, len)} = ${show(walls, sq)}.`);
    } else {
      const l = numbers.length ?? 0;
      const w = numbers.width ?? 0;
      const perimeter = 2 * (l + w);
      walls = perimeter * h;
      steps.push(`Perimeter = 2 × (${show(l, len)} + ${show(w, len)}) = ${show(perimeter, len)}.`);
      steps.push(`Wall area = perimeter × height = ${show(perimeter, len)} × ${show(h, len)} = ${show(walls, sq)}.`);
      if ((choices.ceiling ?? 'yes') === 'yes') {
        ceiling = l * w;
        steps.push(`Ceiling = ${show(l, len)} × ${show(w, len)} = ${show(ceiling, sq)}.`);
      }
    }
    const doors = Math.round(numbers.doors ?? 0);
    const windows = Math.round(numbers.windows ?? 0);
    const openings = doors * DOOR_AREA + windows * WINDOW_AREA;
    const area = Math.max(0, walls + ceiling - openings);
    if (openings > 0) {
      steps.push(`Openings = ${doors} door(s) × ${show(DOOR_AREA, sq)} + ${windows} window(s) × ${show(WINDOW_AREA, sq)} = ${show(openings, sq)}.`);
    }
    steps.push(`Area to cover = ${show(walls + ceiling, sq)} − ${show(openings, sq)} = ${show(area, sq)}.`);

    const sheet = SHEETS[choices.sheet ?? '4x8'] ?? SHEETS['4x8']!;
    const extraPct = numbers.waste ?? 0;
    const total = withExtra(area, extraPct);
    if (extraPct > 0) steps.push(`Add ${num(extraPct, 1)}% extra: ${show(area, sq)} × ${num(1 + extraPct / 100, 3)} = ${show(total, sq)}.`);
    const sheets = bagsForVolume(total, sheet.area);
    steps.push(`Sheets = ${show(total, sq)} ÷ ${show(sheet.area, sq, 2)} per ${sheet.label} sheet = ${num(total / sheet.area, 2)}, rounded up to ${num(sheets, 0)} sheets.`);

    const mud = area * MUD_PER_AREA;
    steps.push(
      imperial
        ? `Joint compound ≈ ${show(area, sq)} × 9.4 gal per 1,000 sq ft = ${show(mud, 'gal', 2)}.`
        : `Joint compound ≈ ${show(area, sq)} × 38.3 L per 100 m² = ${show(mud, 'L', 1)}.`,
    );
    const bucket = numbers.bucket ?? 0;
    const buckets = unitsNeeded(mud, bucket);
    steps.push(`Buckets = ${show(mud, vol, 2)} ÷ ${show(bucket, vol, 2)} = ${num(mud / bucket, 2)}, rounded up to ${num(buckets, 0)}.`);
    const tape = area * TAPE_PER_AREA;
    steps.push(
      imperial
        ? `Paper tape ≈ ${show(area, sq)} × 370 ft per 1,000 sq ft = ${show(tape, 'ft', 0)}.`
        : `Paper tape ≈ ${show(area, sq)} × 121.4 m per 100 m² = ${show(tape, 'm', 0)}.`,
    );

    return {
      primary: [countLine(`Drywall sheets (${sheet.label})`, sheets, 'sheets'), countLine('Joint compound', buckets, 'buckets')],
      details: [
        line('Joint compound (mud)', mud, vol, imperial ? 2 : 1),
        line('Paper joint tape', tape, len, 0),
        line('Area to cover', area, sq, 1),
        countLine('Sheets without extra', bagsForVolume(area, sheet.area), 'sheets'),
        line('Openings left out', openings, sq, 1),
      ],
      steps,
      notes: [
        'Mud and tape use USG’s estimates for its ready-mixed compound and paper tape on a standard taped and finished job. Textured or Level 5 finishes, and setting-type powders, use different amounts.',
        ...(area === 0 ? ['The doors and windows are larger than the area. Check the numbers.'] : []),
      ],
    };
  },
};
