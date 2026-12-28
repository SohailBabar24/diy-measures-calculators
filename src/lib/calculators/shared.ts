/**
 * Fields and steps shared by several calculators, so every calculator asks for
 * shapes, depths, quantities and extra percentages the same way.
 */
import { circleArea, rectangleArea, triangleArea } from '../formulas/geometry';
import type { UnitId } from '../units/catalog';
import { show } from './result';
import type { CalculatorInput, ChoiceFieldDefinition, FieldDefinition, NumberFieldDefinition, UnitSystem } from './types';

/** Largest plan dimension accepted: 1,000 ft (304.8 m). */
export const MAX_PLAN_LENGTH = 304.8;

export const AREA_SHAPES = ['rectangle', 'circle', 'triangle'] as const;

/** Shape drop-down for an area (rectangle, circle, triangle). */
export function areaShapeField(label = 'Shape of the area'): ChoiceFieldDefinition {
  return {
    kind: 'choice',
    name: 'shape',
    label,
    defaultValue: 'rectangle',
    options: [
      { value: 'rectangle', label: 'Rectangle or square' },
      { value: 'circle', label: 'Circle' },
      { value: 'triangle', label: 'Triangle' },
    ],
  };
}

function lengthField(name: string, label: string, extra: Partial<NumberFieldDefinition> = {}): NumberFieldDefinition {
  return {
    kind: 'number',
    name,
    label,
    unit: { imperial: 'ft', metric: 'm' },
    feetAndInches: true,
    required: true,
    allowZero: false,
    max: MAX_PLAN_LENGTH,
    ...extra,
  };
}

/** Length/width, diameter, or base/height fields, each shown only for its shape. */
export function areaDimensionFields(defaults = { length: { imperial: '12', metric: '4' }, width: { imperial: '10', metric: '3' } }): NumberFieldDefinition[] {
  return [
    lengthField('length', 'Length', { defaultValue: defaults.length, showWhen: { field: 'shape', values: ['rectangle'] } }),
    lengthField('width', 'Width', { defaultValue: defaults.width, showWhen: { field: 'shape', values: ['rectangle'] } }),
    lengthField('diameter', 'Diameter', {
      hint: 'The distance straight across the circle, through the middle.',
      showWhen: { field: 'shape', values: ['circle'] },
    }),
    lengthField('base', 'Base', { showWhen: { field: 'shape', values: ['triangle'] } }),
    lengthField('triHeight', 'Height', {
      hint: 'Measured at a right angle from the base to the opposite corner.',
      showWhen: { field: 'shape', values: ['triangle'] },
    }),
  ];
}

/** Depth field in inches or centimetres. */
export function depthField(opts: { label?: string; hint?: string; imperial: string; metric: string; max?: number }): NumberFieldDefinition {
  return {
    kind: 'number',
    name: 'depth',
    label: opts.label ?? 'Depth',
    hint: opts.hint,
    unit: { imperial: 'in', metric: 'cm' },
    defaultValue: { imperial: opts.imperial, metric: opts.metric },
    required: true,
    allowZero: false,
    max: opts.max ?? 3.048,
  };
}

/** "How many" field for identical areas. */
export function quantityField(hint = 'Number of identical areas.'): NumberFieldDefinition {
  return {
    kind: 'number',
    name: 'quantity',
    label: 'How many',
    hint,
    unit: { imperial: 'count', metric: 'count' },
    required: true,
    allowZero: false,
    min: 1,
    max: 1000,
    defaultValue: { imperial: '1', metric: '1' },
  };
}

/** Extra percentage field (waste, settling, compaction). */
export function extraField(opts: { label: string; hint: string; defaultValue: string; max?: number; name?: string }): NumberFieldDefinition {
  return {
    kind: 'number',
    name: opts.name ?? 'waste',
    label: opts.label,
    hint: opts.hint,
    unit: { imperial: 'pct', metric: 'pct' },
    required: true,
    min: 0,
    max: opts.max ?? 50,
    defaultValue: { imperial: opts.defaultValue, metric: opts.defaultValue },
  };
}

export function lengthUnit(system: UnitSystem): UnitId {
  return system === 'imperial' ? 'ft' : 'm';
}
export function smallUnit(system: UnitSystem): UnitId {
  return system === 'imperial' ? 'in' : 'cm';
}
export function areaUnit(system: UnitSystem): UnitId {
  return system === 'imperial' ? 'sqft' : 'm2';
}
export function volumeUnit(system: UnitSystem): UnitId {
  return system === 'imperial' ? 'cuft' : 'm3';
}

/** Area of one shape (m²) and the explanation steps, from the shared area fields. */
export function computeShapeArea({ numbers, choices, system }: CalculatorInput): { area: number; steps: string[] } {
  const shape = choices.shape ?? 'rectangle';
  const len = lengthUnit(system);
  const sq = areaUnit(system);
  if (shape === 'circle') {
    const d = numbers.diameter ?? 0;
    const area = circleArea(d);
    return {
      area,
      steps: [`Area of the circle = π × (diameter ÷ 2)² = 3.1416 × (${show(d, len, 3)} ÷ 2)² = ${show(area, sq)}.`],
    };
  }
  if (shape === 'triangle') {
    const b = numbers.base ?? 0;
    const h = numbers.triHeight ?? 0;
    const area = triangleArea(b, h);
    return { area, steps: [`Area of the triangle = base × height ÷ 2 = ${show(b, len)} × ${show(h, len)} ÷ 2 = ${show(area, sq)}.`] };
  }
  const l = numbers.length ?? 0;
  const w = numbers.width ?? 0;
  const area = rectangleArea(l, w);
  return { area, steps: [`Area = length × width = ${show(l, len)} × ${show(w, len)} = ${show(area, sq)}.`] };
}

/** All shared area fields in order: shape, dimensions. */
export function areaFields(): FieldDefinition[] {
  return [areaShapeField(), ...areaDimensionFields()];
}
