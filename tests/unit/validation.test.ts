import { describe, expect, it } from 'vitest';
import { parseNumberInput, validateNumber } from '../../src/lib/validation/number';

describe('parseNumberInput: accepted formats', () => {
  it.each([
    ['12', 12],
    ['12.5', 12.5],
    ['  7  ', 7],
    ['.5', 0.5],
    ['0', 0],
    ['1,250.75', 1250.75],
    ['1,000,000', 1_000_000],
    ['3/4', 0.75],
    ['3 1/2', 3.5],
    ['3-1/2', 3.5],
    ['10 3/8', 10.375],
  ])('"%s" -> %d', (input, expected) => {
    expect(parseNumberInput(input)).toEqual({ ok: true, value: expected });
  });

  it('treats an empty field as "no value"', () => {
    expect(parseNumberInput('   ')).toEqual({ ok: true, value: null });
  });
});

describe('parseNumberInput: rejected input', () => {
  it.each([
    ['-5', 'negative'],
    ['abc', 'must be a number'],
    ['12ft', 'must be a number'],
    ['1/0', '0 at the bottom'],
    ['2 1/0', '0 at the bottom'],
    ['2,5', 'use a dot'],
    ['1,25,0', 'must be a number'],
    ['1e5', 'must be a number'],
    ['Infinity', 'must be a number'],
  ])('"%s"', (input, message) => {
    const result = parseNumberInput(input);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain(message);
  });
});

describe('validateNumber: rules', () => {
  const rules = { label: 'Length', required: true, allowZero: false, min: 0, max: 1000 };

  it('accepts a value inside the limits', () => {
    expect(validateNumber('999.99', rules)).toEqual({ ok: true, value: 999.99 });
  });

  it('accepts the exact boundary values', () => {
    expect(validateNumber('1000', rules)).toEqual({ ok: true, value: 1000 });
    expect(validateNumber('0.001', rules)).toEqual({ ok: true, value: 0.001 });
  });

  it('rejects empty when required, with the field name in the message', () => {
    expect(validateNumber('', rules)).toEqual({ ok: false, error: 'Length is required.' });
  });

  it('allows empty when optional', () => {
    expect(validateNumber('', { label: 'Waste' })).toEqual({ ok: true, value: null });
  });

  it('rejects zero when zero is not allowed', () => {
    expect(validateNumber('0', rules)).toEqual({ ok: false, error: 'Length must be more than 0.' });
  });

  it('allows zero by default', () => {
    expect(validateNumber('0', { label: 'Waste' })).toEqual({ ok: true, value: 0 });
  });

  it('rejects values above max and below min', () => {
    expect(validateNumber('1000.01', rules)).toEqual({ ok: false, error: 'Length must be 1000 or less.' });
    expect(validateNumber('5', { label: 'Depth', min: 10 })).toEqual({ ok: false, error: 'Depth must be at least 10.' });
  });

  it('rejects absurdly long numbers that overflow', () => {
    expect(validateNumber('9'.repeat(400), { label: 'Length' })).toEqual({ ok: false, error: 'Length is too large.' });
  });

  it('puts the field name in parse errors', () => {
    expect(validateNumber('-1', rules)).toEqual({ ok: false, error: 'Length must not be negative.' });
  });
});
