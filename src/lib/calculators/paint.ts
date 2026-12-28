/**
 * Paint Calculator: wall (and optional ceiling) area minus doors and windows,
 * times coats, divided by a practical coverage rate.
 *
 * Theoretical coverage is the data-sheet spread rate (e.g. 300–400 sq ft per US
 * gallon on smooth, non-porous surfaces: Glidden data sheets). The sheets state
 * that it excludes losses from surface irregularities and porosity, so the
 * calculator reduces it for textured or rough surfaces by percentages that are
 * OUR planning assumptions (shown on the page).
 * Door and window sizes are also our assumptions, shown on the page.
 */
import { toBase } from '../units/catalog';
import { countLine, line, num, show } from './result';
import type { CalculatorDefinition, CalculatorResult, ResultLine } from './types';

/** Our assumptions for openings (m²): a 36 × 80 in door and a 3 × 5 ft window. */
export const DOOR_AREA = toBase(36 * 80, 'sqin');
export const WINDOW_AREA = toBase(15, 'sqft');

/** Our planning assumptions for coverage lost on non-smooth surfaces. */
export const SURFACE_LOSS: Record<string, { label: string; loss: number }> = {
  smooth: { label: 'Smooth, previously painted', loss: 0 },
  textured: { label: 'Lightly textured', loss: 15 },
  rough: { label: 'Rough or porous (new plaster, bare wood, brick)', loss: 25 },
};

export const paintCalculator: CalculatorDefinition = {
  id: 'paint',
  fields: [
    {
      kind: 'choice',
      name: 'surface',
      label: 'What are you painting?',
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
      showWhen: { field: 'surface', values: ['room'] },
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
      showWhen: { field: 'surface', values: ['room'] },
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
      max: 15,
    },
    {
      kind: 'choice',
      name: 'ceiling',
      label: 'Paint the ceiling too?',
      defaultValue: 'no',
      options: [
        { value: 'no', label: 'No, walls only' },
        { value: 'yes', label: 'Yes, with the same paint' },
      ],
      showWhen: { field: 'surface', values: ['room'] },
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
      kind: 'number',
      name: 'coats',
      label: 'Coats',
      hint: 'Two coats is common for a colour change; the paint label says what it needs.',
      unit: { imperial: 'count', metric: 'count' },
      defaultValue: { imperial: '2', metric: '2' },
      required: true,
      allowZero: false,
      min: 1,
      max: 5,
    },
    {
      kind: 'number',
      name: 'coverage',
      label: 'Coverage on the can',
      hint: 'The spread rate per coat on the label or data sheet. Many interior paints state 300 to 400 sq ft per gallon.',
      unit: { imperial: 'sqftPerGal', metric: 'm2PerL' },
      defaultValue: { imperial: '350', metric: '8.6' },
      required: true,
      allowZero: false,
      min: toBase(50, 'sqftPerGal'),
      max: toBase(1000, 'sqftPerGal'),
    },
    {
      kind: 'choice',
      name: 'condition',
      label: 'Surface condition',
      defaultValue: 'smooth',
      options: Object.entries(SURFACE_LOSS).map(([value, s]) => ({
        value,
        label: s.loss ? `${s.label}: ${s.loss}% less coverage` : `${s.label}: coverage as stated`,
      })),
    },
  ],

  compute({ numbers, choices, system }): CalculatorResult {
    const sq = system === 'imperial' ? 'sqft' : 'm2';
    const len = system === 'imperial' ? 'ft' : 'm';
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
      if (choices.ceiling === 'yes') {
        ceiling = l * w;
        steps.push(`Ceiling = ${show(l, len)} × ${show(w, len)} = ${show(ceiling, sq)}.`);
      }
    }

    const doors = Math.round(numbers.doors ?? 0);
    const windows = Math.round(numbers.windows ?? 0);
    const openings = doors * DOOR_AREA + windows * WINDOW_AREA;
    if (openings > 0) steps.push(`Openings = ${doors} door(s) × ${show(DOOR_AREA, sq)} + ${windows} window(s) × ${show(WINDOW_AREA, sq)} = ${show(openings, sq)}.`);
    const area = Math.max(0, walls + ceiling - openings);
    steps.push(`Area to paint = ${show(walls + ceiling, sq)} − ${show(openings, sq)} = ${show(area, sq)}.`);

    const coats = Math.round(numbers.coats ?? 1);
    const paintedArea = area * coats;
    steps.push(`For ${coats} coat(s): ${show(area, sq)} × ${coats} = ${show(paintedArea, sq)}.`);

    const stated = numbers.coverage ?? toBase(350, 'sqftPerGal'); // m² per m³
    const loss = SURFACE_LOSS[choices.condition ?? 'smooth']?.loss ?? 0;
    const practical = stated * (1 - loss / 100);
    const covUnit = system === 'imperial' ? 'sqftPerGal' : 'm2PerL';
    if (loss > 0) steps.push(`Practical coverage = ${show(stated, covUnit, 1)} × (1 − ${loss}%) = ${show(practical, covUnit, 1)}.`);
    const paint = paintedArea / practical; // m³
    const volUnit = system === 'imperial' ? 'gal' : 'L';
    steps.push(`Paint = ${show(paintedArea, sq)} ÷ ${show(practical, covUnit, 1)} = ${show(paint, volUnit, 2)}.`);

    const details: ResultLine[] = [];
    if (system === 'imperial') {
      const gallons = paint / toBase(1, 'gal');
      details.push(countLine('Whole gallons to buy', Math.ceil(gallons - 1e-9), 'gal'));
      steps.push(`Rounded up: ${num(Math.ceil(gallons - 1e-9), 0)} gallon can(s), or a mix of gallons and quarts (1 quart = ¼ gallon).`);
    } else {
      const litres = paint / toBase(1, 'L');
      details.push(countLine('Whole litres to buy', Math.ceil(litres - 1e-9), 'L'));
    }
    details.push(line('Area to paint (one coat)', area, sq, 1), line('Openings left out', openings, sq, 1));

    return {
      primary:
        system === 'imperial'
          ? [line('Paint needed', paint, 'gal', 2), line('Paint needed', paint, 'L', 1)]
          : [line('Paint needed', paint, 'L', 1), line('Paint needed', paint, 'gal', 2)],
      details,
      steps,
      notes: area === 0 ? ['The doors and windows are larger than the wall area. Check the numbers.'] : [],
    };
  },
};
