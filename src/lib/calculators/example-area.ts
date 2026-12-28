/**
 * EXAMPLE calculator used to prove the shared calculator architecture and tests.
 * It is not one of the planned calculators and is never listed in the sitemap.
 * Area of a rectangle, shown in both square feet and square metres.
 */
import { rectangleArea } from '../formulas/geometry';
import { line, show } from './result';
import type { CalculatorDefinition } from './types';

export const exampleAreaCalculator: CalculatorDefinition = {
  id: 'example-area',
  fields: [
    {
      kind: 'number',
      name: 'length',
      label: 'Length',
      unit: { imperial: 'ft', metric: 'm' },
      hint: 'Decimals or fractions, e.g. 12.5 or 12 1/2',
      required: true,
      allowZero: false,
      max: 30480,
    },
    {
      kind: 'number',
      name: 'width',
      label: 'Width',
      unit: { imperial: 'ft', metric: 'm' },
      required: true,
      allowZero: false,
      max: 30480,
    },
  ],
  compute({ numbers, system }) {
    const length = numbers.length ?? 0;
    const width = numbers.width ?? 0;
    const area = rectangleArea(length, width);
    const lenUnit = system === 'imperial' ? 'ft' : 'm';
    const areaUnit = system === 'imperial' ? 'sqft' : 'm2';
    const lines = [line('Area', area, 'sqft', 2), line('Area', area, 'm2', 2)];
    return {
      primary: system === 'imperial' ? lines : lines.reverse(),
      details: [],
      steps: [`Area = length × width = ${show(length, lenUnit)} × ${show(width, lenUnit)} = ${show(area, areaUnit)}.`],
    };
  },
};
