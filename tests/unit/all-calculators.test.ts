/**
 * Edge cases checked on EVERY registered calculator, in both unit systems and
 * for every option of every drop-down:
 *  - the default inputs give finite, non-negative results with working shown
 *  - text, negative numbers and (where not allowed) zero are rejected
 *  - decimals are accepted
 */
import { describe, expect, it } from 'vitest';
import { CALCULATORS } from '../../src/lib/calculators/registry';
import type { CalculatorDefinition, UnitSystem } from '../../src/lib/calculators/types';
import { isFieldVisible, validateForm } from '../../src/lib/calculators/validate';

const SYSTEMS: UnitSystem[] = ['imperial', 'metric'];

function defaults(calc: CalculatorDefinition, system: UnitSystem, overrides: Record<string, string> = {}) {
  const raw: Record<string, string> = {};
  for (const f of calc.fields) {
    if (f.kind === 'choice') raw[f.name] = f.defaultValue;
  }
  Object.assign(raw, overrides);
  for (const f of calc.fields) {
    if (f.kind !== 'number') continue;
    const d = f.defaultValue?.[system];
    raw[f.name] = d ?? (f.required && isFieldVisible(f, raw) ? '2' : '');
  }
  return raw;
}

function choiceVariants(calc: CalculatorDefinition): Record<string, string>[] {
  const variants: Record<string, string>[] = [{}];
  for (const f of calc.fields) {
    if (f.kind === 'choice') for (const o of f.options) variants.push({ [f.name]: o.value });
  }
  return variants;
}

for (const calc of Object.values(CALCULATORS)) {
  describe(`${calc.id} calculator: edge cases`, () => {
    for (const system of SYSTEMS) {
      it(`${system}: every option with default inputs gives finite, non-negative results`, () => {
        for (const variant of choiceVariants(calc)) {
          const form = validateForm(calc, defaults(calc, system, variant), system);
          expect(form.valid, `${JSON.stringify(variant)} ${JSON.stringify(form.errors)}`).toBe(true);
          const r = calc.compute(form.input);
          expect(r.primary.length).toBeGreaterThan(0);
          expect(r.steps.length).toBeGreaterThan(0);
          for (const l of [...r.primary, ...r.details]) {
            expect(Number.isFinite(l.value), `${l.label} ${JSON.stringify(variant)}`).toBe(true);
            expect(l.value, `${l.label} ${JSON.stringify(variant)}`).toBeGreaterThanOrEqual(0);
          }
        }
      });

      it(`${system}: rejects text and negative numbers, and zero where it makes no sense`, () => {
        const base = defaults(calc, system);
        for (const f of calc.fields) {
          if (f.kind !== 'number' || !isFieldVisible(f, base)) continue;
          expect(validateForm(calc, { ...base, [f.name]: 'abc' }, system).errors[f.name], `${f.name} text`).toBeTruthy();
          expect(validateForm(calc, { ...base, [f.name]: '-1' }, system).errors[f.name], `${f.name} negative`).toBeTruthy();
          if (f.allowZero === false) {
            expect(validateForm(calc, { ...base, [f.name]: '0' }, system).errors[f.name], `${f.name} zero`).toBeTruthy();
          }
        }
      });

      it(`${system}: accepts decimal input`, () => {
        const base = defaults(calc, system);
        for (const f of calc.fields) {
          if (f.kind !== 'number' || !isFieldVisible(f, base) || f.unit[system] === 'count') continue;
          const typed = Number(base[f.name]);
          if (!Number.isFinite(typed) || typed === 0) continue;
          const decimal = String(typed * 1.05);
          const form = validateForm(calc, { ...base, [f.name]: decimal }, system);
          expect(form.errors[f.name], `${f.name} = ${decimal}`).toBeUndefined();
        }
      });
    }
  });
}
