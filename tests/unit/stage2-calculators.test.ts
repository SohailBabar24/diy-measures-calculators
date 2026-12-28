/**
 * Square Footage, Cubic Yard, Gravel and Soil calculators, plus the Concrete
 * custom bag yield. Every expected number is worked out by hand in the comment.
 */
import { describe, expect, it } from 'vitest';
import { concreteCalculator } from '../../src/lib/calculators/concrete';
import { cubicYardCalculator } from '../../src/lib/calculators/cubic-yard';
import { gravelCalculator } from '../../src/lib/calculators/gravel';
import { soilCalculator } from '../../src/lib/calculators/soil';
import { squareFootageCalculator } from '../../src/lib/calculators/square-footage';
import type { CalculatorDefinition } from '../../src/lib/calculators/types';
import { validateForm } from '../../src/lib/calculators/validate';
import { bagsForVolume, weightFromVolume, withExtra } from '../../src/lib/formulas/bulk';
import { circleArea, triangleArea } from '../../src/lib/formulas/geometry';
import { fromBase, toBase } from '../../src/lib/units/catalog';

type Raw = Record<string, string>;
function run(calc: CalculatorDefinition, raw: Raw, system: 'imperial' | 'metric' = 'imperial') {
  const form = validateForm(calc, raw, system);
  expect(form.valid, JSON.stringify(form.errors)).toBe(true);
  return calc.compute(form.input);
}
function errors(calc: CalculatorDefinition, raw: Raw, system: 'imperial' | 'metric' = 'imperial') {
  return validateForm(calc, raw, system).errors;
}
const detail = (r: { details: { label: string; value: number }[] }, label: string) => r.details.find((d) => d.label.startsWith(label))?.value;

describe('shared formulas', () => {
  it('circle area: diameter 4 → π × 2² = 12.566', () => expect(circleArea(4)).toBeCloseTo(12.56637, 5));
  it('triangle area: 6 × 8 ÷ 2 = 24', () => expect(triangleArea(6, 8)).toBe(24));
  it('extra: 15 with 10% = 16.5', () => expect(withExtra(15, 10)).toBeCloseTo(16.5, 10));
  it('bags round up but ignore float noise: 3.0000000001 → 3, 3.2 → 4', () => {
    expect(bagsForVolume(3.0000000001, 1)).toBe(3);
    expect(bagsForVolume(3.2, 1)).toBe(4);
  });
  it('weight = volume × density', () => expect(weightFromVolume(2, 1500)).toBe(3000));
  it('rejects negative values', () => {
    expect(() => circleArea(-1)).toThrow(RangeError);
    expect(() => weightFromVolume(-1, 1)).toThrow(RangeError);
    expect(() => withExtra(1, -5)).toThrow(RangeError);
  });
  it('1 ton per cubic yard = 1.18655 tonnes per cubic metre (907.18474 kg ÷ 0.764555 m³)', () => {
    expect(fromBase(toBase(1, 'tonPerCuyd'), 'tPerM3')).toBeCloseTo(1.186553, 6);
  });
  it('1 acre = 43,560 sq ft = 4,046.86 m²', () => expect(toBase(1, 'acre')).toBeCloseTo(4046.8564224, 6));
});

describe('square footage calculator', () => {
  it('12 ft × 10 ft = 120 sq ft = 11.15 m² = 13.33 sq yd', () => {
    const r = run(squareFootageCalculator, { shape: 'rectangle', length: '12', width: '10', quantity: '1', waste: '0' });
    expect(r.primary[0]).toMatchObject({ unit: 'sq ft' });
    expect(r.primary[0]?.value).toBeCloseTo(120, 9);
    expect(r.primary[1]?.value).toBeCloseTo(11.148, 3);
    expect(detail(r, 'Square yards')).toBeCloseTo(13.333, 3);
  });
  it('feet and inches: 10 ft 6 in × 10 ft = 105 sq ft', () => {
    const r = run(squareFootageCalculator, { shape: 'rectangle', length: '10', length__in: '6', width: '10', quantity: '1', waste: '0' });
    expect(r.primary[0]?.value).toBeCloseTo(105, 9);
  });
  it('triangle base 6 ft, height 8 ft = 24 sq ft; three of them = 72', () => {
    const r = run(squareFootageCalculator, { shape: 'triangle', base: '6', triHeight: '8', quantity: '3', waste: '0' });
    expect(r.primary[0]?.value).toBeCloseTo(72, 9);
  });
  it('metric circle 4 m across = 12.57 m² first, then 135.26 sq ft', () => {
    const r = run(squareFootageCalculator, { shape: 'circle', diameter: '4', quantity: '1', waste: '0' }, 'metric');
    expect(r.primary[0]?.unit).toBe('m²');
    expect(r.primary[0]?.value).toBeCloseTo(12.566, 3);
    expect(r.primary[1]?.value).toBeCloseTo(135.26, 2);
  });
  it('10% extra and price: 120 sq ft → 132 sq ft; at 3.50 per sq ft = 462.00', () => {
    const r = run(squareFootageCalculator, { shape: 'rectangle', length: '12', width: '10', quantity: '1', waste: '10', price: '3.50' });
    expect(r.primary[0]?.value).toBeCloseTo(132, 9);
    expect(detail(r, 'Estimated cost')).toBeCloseTo(462, 9);
    expect(detail(r, 'Area before extra')).toBeCloseTo(120, 9);
  });
  it('metric price per m²: 20 m² at 25 = 500', () => {
    const r = run(squareFootageCalculator, { shape: 'rectangle', length: '5', width: '4', quantity: '1', waste: '0', price: '25' }, 'metric');
    expect(detail(r, 'Estimated cost')).toBeCloseTo(500, 9);
  });
  it('rejects zero, negative and text', () => {
    expect(errors(squareFootageCalculator, { shape: 'rectangle', length: '0', width: '10', quantity: '1', waste: '0' }).length).toMatch(/more than 0/);
    expect(errors(squareFootageCalculator, { shape: 'rectangle', length: '-3', width: '10', quantity: '1', waste: '0' }).length).toMatch(/negative/);
    expect(errors(squareFootageCalculator, { shape: 'rectangle', length: 'ten', width: '10', quantity: '1', waste: '0' }).length).toMatch(/number/);
  });
  it('only validates the fields of the chosen shape', () => {
    expect(validateForm(squareFootageCalculator, { shape: 'circle', diameter: '3', quantity: '1', waste: '0' }, 'imperial').valid).toBe(true);
  });
});

describe('cubic yard calculator', () => {
  it('10 × 10 ft × 6 in = 50 cu ft = 1.85 cu yd', () => {
    const r = run(cubicYardCalculator, { shape: 'rectangle', length: '10', width: '10', depth: '6', quantity: '1', waste: '0' });
    expect(r.primary[0]?.unit).toBe('cu yd');
    expect(r.primary[0]?.value).toBeCloseTo(50 / 27, 9);
    expect(detail(r, 'Cubic feet')).toBeCloseTo(50, 9);
  });
  it('one cubic yard: 9 ft × 9 ft × 4 in = 27 cu ft = 1 cu yd = 0.7646 m³', () => {
    const r = run(cubicYardCalculator, { shape: 'rectangle', length: '9', width: '9', depth: '4', quantity: '1', waste: '0' });
    expect(r.primary[0]?.value).toBeCloseTo(1, 9);
    expect(r.primary[1]?.value).toBeCloseTo(0.764555, 6);
  });
  it('metric circle 3 m × 20 cm = 1.4137 m³, 1414 L', () => {
    const r = run(cubicYardCalculator, { shape: 'circle', diameter: '3', depth: '20', quantity: '1', waste: '0' }, 'metric');
    expect(r.primary[0]?.value).toBeCloseTo(1.41372, 4);
    expect(detail(r, 'Litres')).toBeCloseTo(1413.72, 1);
  });
  it('depth over 100 ft is rejected', () => {
    expect(errors(cubicYardCalculator, { shape: 'rectangle', length: '10', width: '10', depth: '1300', quantity: '1', waste: '0' }).depth).toMatch(/or less/);
  });
});

describe('gravel calculator', () => {
  it('path 20 × 3 ft × 3 in, gravel 1.42, 10% → 16.5 cu ft = 0.611 cu yd → 0.8678 tons', () => {
    const r = run(gravelCalculator, { material: 'gravel', shape: 'rectangle', length: '20', width: '3', depth: '3', quantity: '1', waste: '10' });
    expect(r.primary[0]?.unit).toBe('tons');
    expect(r.primary[0]?.value).toBeCloseTo((16.5 / 27) * 1.42, 9);
    expect(detail(r, 'Volume')).toBeCloseTo(16.5 / 27, 9);
  });
  it('sand 1.45 and crushed base 1.80 tons per cubic yard', () => {
    const base = { shape: 'rectangle', length: '9', width: '9', depth: '4', quantity: '1', waste: '0' }; // 1 cu yd
    expect(run(gravelCalculator, { ...base, material: 'sand' }).primary[0]?.value).toBeCloseTo(1.45, 9);
    expect(run(gravelCalculator, { ...base, material: 'crushed' }).primary[0]?.value).toBeCloseTo(1.8, 9);
  });
  it('custom density is required and used: 1 cu yd × 1.6 = 1.6 tons', () => {
    expect(errors(gravelCalculator, { material: 'custom', shape: 'rectangle', length: '9', width: '9', depth: '4', quantity: '1', waste: '0', density: '' }).density).toMatch(/required/);
    const r = run(gravelCalculator, { material: 'custom', density: '1.6', shape: 'rectangle', length: '9', width: '9', depth: '4', quantity: '1', waste: '0' });
    expect(r.primary[0]?.value).toBeCloseTo(1.6, 9);
  });
  it('metric driveway 6 × 3 m × 10 cm crushed, 10% → 1.98 m³ × 2.1358 = 4.229 t', () => {
    const r = run(gravelCalculator, { material: 'crushed', shape: 'rectangle', length: '6', width: '3', depth: '10', quantity: '1', waste: '10' }, 'metric');
    expect(r.primary[0]?.unit).toBe('t');
    expect(r.primary[0]?.value).toBeCloseTo(1.98 * 1.8 * 1.186553, 3);
  });
  it('rejects a supplier density outside 0.3–3 tons per cubic yard', () => {
    expect(errors(gravelCalculator, { material: 'custom', density: '5', shape: 'rectangle', length: '9', width: '9', depth: '4', quantity: '1', waste: '0' }).density).toMatch(/or less/);
  });
});

describe('soil calculator', () => {
  it('bed 8 × 4 ft × 12 in, 10%, 1 cu ft bags → 35.2 cu ft = 1.30 cu yd, 36 bags, 1.04 tons', () => {
    const r = run(soilCalculator, { shape: 'rectangle', length: '8', width: '4', depth: '12', quantity: '1', waste: '10', bagSize: '1' });
    expect(r.primary[0]?.value).toBeCloseTo(35.2 / 27, 9);
    expect(detail(r, 'Bags of')).toBe(36);
    expect(detail(r, 'Approximate weight')).toBeCloseTo((35.2 / 27) * 0.8, 9);
  });
  it('1.5 cu ft bags for one cubic yard: 27 ÷ 1.5 = 18 bags', () => {
    const r = run(soilCalculator, { shape: 'rectangle', length: '9', width: '9', depth: '4', quantity: '1', waste: '0', bagSize: '1.5' });
    expect(detail(r, 'Bags of')).toBe(18);
  });
  it('metric bed 2.4 × 1.2 m × 30 cm, 10%, 40 L bags → 0.9504 m³, 24 bags', () => {
    const r = run(soilCalculator, { shape: 'rectangle', length: '2.4', width: '1.2', depth: '30', quantity: '1', waste: '10', bagSize: '40' }, 'metric');
    expect(r.primary[0]?.value).toBeCloseTo(0.9504, 9);
    expect(detail(r, 'Bags of')).toBe(24);
  });
  it('bag size must be more than 0', () => {
    expect(errors(soilCalculator, { shape: 'rectangle', length: '8', width: '4', depth: '12', quantity: '1', waste: '10', bagSize: '0' }).bagSize).toMatch(/more than 0/);
  });
});

describe('concrete: your own bag yield', () => {
  it('10 × 10 ft × 4 in, 10% = 36.667 cu ft; 0.5 cu ft bags → 74 bags', () => {
    const r = run(concreteCalculator, { shape: 'slab', length: '10', width: '10', thickness: '4', quantity: '1', waste: '10', customYield: '0.5' });
    expect(detail(r, 'Your bags')).toBe(74);
    expect(r.steps.some((s) => s.startsWith('Your bags'))).toBe(true);
  });
  it('metric shows litres, and 14 L bags: 1.2 m³ × 1.05 = 1,260 L ÷ 14 = 90 bags', () => {
    const r = run(concreteCalculator, { shape: 'slab', length: '3', width: '4', thickness: '10', quantity: '1', waste: '5', customYield: '14' }, 'metric');
    expect(detail(r, 'Volume in litres')).toBeCloseTo(1260, 6);
    expect(detail(r, 'Your bags')).toBe(90);
  });
  it('without a yield, no extra line', () => {
    const r = run(concreteCalculator, { shape: 'slab', length: '10', width: '10', thickness: '4', quantity: '1', waste: '10' });
    expect(detail(r, 'Your bags')).toBeUndefined();
  });
});
