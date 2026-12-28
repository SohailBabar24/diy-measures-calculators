/**
 * Turns raw form text into the numbers and choices a calculator needs.
 * Never throws. Returns plain-English errors keyed by field name.
 */
import { formatNumber } from '../format';
import { fromBase, toBase, unitInfo } from '../units/catalog';
import { parseNumberInput } from '../validation/number';
import type {
  CalculatorDefinition,
  CalculatorInput,
  FieldDefinition,
  NumberFieldDefinition,
  UnitSystem,
} from './types';

export interface FormValidation {
  input: CalculatorInput;
  errors: Record<string, string>;
  valid: boolean;
}

/** Name of the second (inches) box of a feet-and-inches field. */
export function inchesName(name: string): string {
  return `${name}__in`;
}

/** Is this field shown for the current choices? */
export function isFieldVisible(field: FieldDefinition, choices: Record<string, string>): boolean {
  if (!field.showWhen) return true;
  return field.showWhen.values.includes(choices[field.showWhen.field] ?? '');
}

function limitText(baseValue: number, field: NumberFieldDefinition, system: UnitSystem): string {
  const unit = field.unit[system];
  const value = fromBase(baseValue, unit);
  const decimals = Number.isInteger(value) ? 0 : 2;
  const symbol = unitInfo(unit).symbol;
  return `${formatNumber(value, decimals)}${symbol === '%' ? '%' : symbol ? ` ${symbol}` : ''}`;
}

/** Reads one number field. Returns the value in SI base units, null when empty, or an error. */
function readNumber(
  field: NumberFieldDefinition,
  raw: Record<string, string>,
  system: UnitSystem,
): { value: number | null } | { error: string } {
  const label = field.label;
  const split = field.feetAndInches === true && system === 'imperial';
  const main = parseNumberInput(raw[field.name] ?? '');
  if (!main.ok) return { error: `${label} ${main.error}.` };
  let typed = main.value;

  if (split) {
    const inches = parseNumberInput(raw[inchesName(field.name)] ?? '');
    if (!inches.ok) return { error: `${label} (inches) ${inches.error}.` };
    if (inches.value !== null) typed = (typed ?? 0) + inches.value / 12;
  }

  if (typed === null) return field.required ? { error: `${label} is required.` } : { value: null };
  if (!Number.isFinite(typed)) return { error: `${label} is too large.` };
  if (field.allowZero === false && typed === 0) return { error: `${label} must be more than 0.` };

  const base = toBase(typed, field.unit[system]);
  if (field.min !== undefined && base < field.min - 1e-12) {
    return { error: `${label} must be at least ${limitText(field.min, field, system)}.` };
  }
  if (field.max !== undefined && base > field.max + 1e-12) {
    return { error: `${label} must be ${limitText(field.max, field, system)} or less.` };
  }
  return { value: base };
}

/** Validates every visible field of a calculator from raw text inputs. */
export function validateForm(
  calc: CalculatorDefinition,
  raw: Record<string, string>,
  system: UnitSystem,
): FormValidation {
  const numbers: Record<string, number> = {};
  const choices: Record<string, string> = {};
  const errors: Record<string, string> = {};

  for (const field of calc.fields) {
    if (field.kind !== 'choice') continue;
    const value = raw[field.name] ?? field.defaultValue;
    if (field.options.some((o) => o.value === value)) choices[field.name] = value;
    else errors[field.name] = `Please choose a ${field.label.toLowerCase()}.`;
  }

  for (const field of calc.fields) {
    if (field.kind !== 'number' || !isFieldVisible(field, choices)) continue;
    const result = readNumber(field, raw, system);
    if ('error' in result) errors[field.name] = result.error;
    else if (result.value !== null) numbers[field.name] = result.value;
  }

  return { input: { numbers, choices, system }, errors, valid: Object.keys(errors).length === 0 };
}
