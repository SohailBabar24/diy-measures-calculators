import { describe, expect, it } from 'vitest';
import { exampleAreaCalculator } from '../../src/lib/calculators/example-area';
import { CALCULATORS } from '../../src/lib/calculators/registry';
import type { CalculatorDefinition } from '../../src/lib/calculators/types';
import { inchesName, isFieldVisible, validateForm } from '../../src/lib/calculators/validate';
import { formatNumber, formatTrimmed } from '../../src/lib/format';
import { UNITS } from '../../src/lib/units/catalog';

describe('calculator registry', () => {
  it('registers every calculator under its own id', () => {
    for (const [id, calc] of Object.entries(CALCULATORS)) expect(calc.id).toBe(id);
  });

  it('gives every field a label, unique name and valid units/options', () => {
    for (const calc of Object.values(CALCULATORS)) {
      const names = calc.fields.map((f) => f.name);
      expect(new Set(names).size, calc.id).toBe(names.length);
      for (const field of calc.fields) {
        expect(field.label.length).toBeGreaterThan(0);
        if (field.kind === 'number') {
          expect(UNITS[field.unit.imperial], field.name).toBeDefined();
          expect(UNITS[field.unit.metric], field.name).toBeDefined();
          expect(UNITS[field.unit.imperial].dimension).toBe(UNITS[field.unit.metric].dimension);
          if (field.feetAndInches) expect(field.unit.imperial).toBe('ft');
        } else {
          expect(field.options.map((o) => o.value)).toContain(field.defaultValue);
        }
        if (field.showWhen) {
          const controller = calc.fields.find((f) => f.name === field.showWhen?.field);
          expect(controller?.kind, `${calc.id}.${field.name}`).toBe('choice');
        }
      }
    }
  });
});

describe('example area calculator (new input model)', () => {
  const run = (raw: Record<string, string>, system: 'imperial' | 'metric') => {
    const form = validateForm(exampleAreaCalculator, raw, system);
    expect(form.valid, JSON.stringify(form.errors)).toBe(true);
    return exampleAreaCalculator.compute(form.input);
  };

  it('imperial: 12 ft x 10 ft = 120 sq ft = 11.15 m²', () => {
    const [sqft, sqm] = run({ length: '12', width: '10' }, 'imperial').primary;
    expect(sqft?.value).toBeCloseTo(120, 9);
    expect(sqft?.unit).toBe('sq ft');
    expect(sqm?.value).toBeCloseTo(11.1483648, 9); // 120 × 0.09290304 (exact)
  });

  it('metric: 5 m x 4 m = 20 m² first, then 215.28 sq ft', () => {
    const [sqm, sqft] = run({ length: '5', width: '4' }, 'metric').primary;
    expect(sqm?.value).toBeCloseTo(20, 9);
    expect(sqm?.unit).toBe('m²');
    expect(sqft?.value).toBeCloseTo(215.278208, 6);
  });

  it('accepts fractions: 12 1/2 ft x 8 ft = 100 sq ft', () => {
    expect(run({ length: '12 1/2', width: '8' }, 'imperial').primary[0]?.value).toBeCloseTo(100, 9);
  });

  it('explains the calculation step by step', () => {
    expect(run({ length: '12', width: '10' }, 'imperial').steps[0]).toBe('Area = length × width = 12 ft × 10 ft = 120 sq ft.');
  });

  it('reports every invalid field at once', () => {
    const form = validateForm(exampleAreaCalculator, { length: '', width: '-3' }, 'imperial');
    expect(form.valid).toBe(false);
    expect(form.errors).toEqual({ length: 'Length is required.', width: 'Width must not be negative.' });
  });

  it('rejects zero-size rectangles and text', () => {
    expect(validateForm(exampleAreaCalculator, { length: '0', width: '5' }, 'imperial').errors.length).toBe('Length must be more than 0.');
    expect(validateForm(exampleAreaCalculator, { length: 'ten', width: '5' }, 'imperial').errors.length).toMatch(/must be a number/);
  });

  it('applies limits in the unit the visitor uses', () => {
    // max is 30,480 m = 100,000 ft
    expect(validateForm(exampleAreaCalculator, { length: '100001', width: '1' }, 'imperial').errors.length).toBe('Length must be 100,000 ft or less.');
    expect(validateForm(exampleAreaCalculator, { length: '30481', width: '1' }, 'metric').errors.length).toBe('Length must be 30,480 m or less.');
  });
});

/** A small calculator that uses every input feature. */
const featureCalc: CalculatorDefinition = {
  id: 'feature-test',
  fields: [
    { kind: 'choice', name: 'mode', label: 'Mode', defaultValue: 'a', options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }] },
    { kind: 'number', name: 'len', label: 'Length', unit: { imperial: 'ft', metric: 'm' }, feetAndInches: true, required: true, allowZero: false },
    { kind: 'number', name: 'onlyB', label: 'Only B', unit: { imperial: 'in', metric: 'cm' }, required: true, showWhen: { field: 'mode', values: ['b'] } },
    { kind: 'number', name: 'pct', label: 'Waste', unit: { imperial: 'pct', metric: 'pct' }, min: 0, max: 50 },
  ],
  compute: ({ numbers }) => ({ primary: [], details: [], steps: [String(numbers.len)] }),
};

describe('feet-and-inches fields', () => {
  it('adds inches to feet and converts to metres', () => {
    const form = validateForm(featureCalc, { len: '12', [inchesName('len')]: '6' }, 'imperial');
    expect(form.input.numbers.len).toBeCloseTo(12.5 * 0.3048, 12);
  });

  it('accepts inches only, and fractional inches', () => {
    expect(validateForm(featureCalc, { len: '', len__in: '6' }, 'imperial').input.numbers.len).toBeCloseTo(0.1524, 12);
    expect(validateForm(featureCalc, { len: '1', len__in: '3 1/2' }, 'imperial').input.numbers.len).toBeCloseTo((15.5 / 12) * 0.3048, 12);
  });

  it('ignores the inches box in metric', () => {
    expect(validateForm(featureCalc, { len: '2', len__in: '6' }, 'metric').input.numbers.len).toBe(2);
  });

  it('reports errors in the inches box and requires a value', () => {
    expect(validateForm(featureCalc, { len: '1', len__in: '-2' }, 'imperial').errors.len).toBe('Length (inches) must not be negative.');
    expect(validateForm(featureCalc, { len: '', len__in: '' }, 'imperial').errors.len).toBe('Length is required.');
    expect(validateForm(featureCalc, { len: '0', len__in: '0' }, 'imperial').errors.len).toBe('Length must be more than 0.');
  });
});

describe('choices and conditional fields', () => {
  it('uses the default choice and skips fields that are hidden', () => {
    const form = validateForm(featureCalc, { len: '3' }, 'metric');
    expect(form.valid).toBe(true);
    expect(form.input.choices.mode).toBe('a');
    expect(form.input.numbers.onlyB).toBeUndefined();
  });

  it('validates a field once its choice is selected', () => {
    expect(validateForm(featureCalc, { mode: 'b', len: '3' }, 'metric').errors.onlyB).toBe('Only B is required.');
    expect(validateForm(featureCalc, { mode: 'b', len: '3', onlyB: '10' }, 'metric').input.numbers.onlyB).toBeCloseTo(0.1, 12);
  });

  it('rejects a choice that is not in the list', () => {
    expect(validateForm(featureCalc, { mode: 'zzz', len: '3' }, 'metric').errors.mode).toBe('Please choose a mode.');
  });

  it('isFieldVisible follows showWhen', () => {
    const field = featureCalc.fields[2]!;
    expect(isFieldVisible(field, { mode: 'a' })).toBe(false);
    expect(isFieldVisible(field, { mode: 'b' })).toBe(true);
  });

  it('checks percentage limits', () => {
    expect(validateForm(featureCalc, { len: '3', pct: '51' }, 'metric').errors.pct).toBe('Waste must be 50% or less.');
    expect(validateForm(featureCalc, { len: '3', pct: '0' }, 'metric').valid).toBe(true);
  });
});

describe('number formatting', () => {
  it('adds thousands separators and fixed decimals', () => expect(formatNumber(1234.5, 2)).toBe('1,234.50'));
  it('never shows -0', () => expect(formatNumber(-0, 1)).toBe('0.0'));
  it('shows a dash for non-finite values', () => expect(formatNumber(Number.NaN, 2)).toBe('—'));
  it('trims trailing zeros for explanations', () => {
    expect(formatTrimmed(10, 2)).toBe('10');
    expect(formatTrimmed(0.6000000001, 4)).toBe('0.6');
    expect(formatTrimmed(0.1 + 0.2, 3)).toBe('0.3');
  });
});
