/**
 * Parses what a person types into a number field. Accepts:
 *   "12", "12.5", ".5", "1,250.75" (thousands separators), "3/4", "3 1/2", "3-1/2"
 * Fractions matter because US tape measures are read in fractions of an inch.
 * Never throws: returns either { ok: true, value } or { ok: false, error } with a
 * plain-English message that can be shown next to the field.
 */

export type ParseResult = { ok: true; value: number } | { ok: false; error: string };

export interface NumberRules {
  /** Field name used in messages, e.g. "Length". */
  label: string;
  required?: boolean;
  min?: number;
  max?: number;
  /** When false, 0 is rejected (e.g. a slab cannot be 0 inches thick). Default true. */
  allowZero?: boolean;
}

const DECIMAL = /^\d{1,3}(,\d{3})+(\.\d+)?$|^\d+(\.\d+)?$|^\.\d+$/;
const FRACTION = /^(\d+)\/(\d+)$/;
const MIXED = /^(\d+)[\s-]+(\d+)\/(\d+)$/;

export function parseNumberInput(raw: string): ParseResult | { ok: true; value: null } {
  const text = raw.trim();
  if (text === '') return { ok: true, value: null };
  if (text.startsWith('-')) return { ok: false, error: 'must not be negative' };

  if (DECIMAL.test(text)) return { ok: true, value: Number(text.replaceAll(',', '')) };

  const mixed = MIXED.exec(text);
  if (mixed) {
    const [, whole, num, den] = mixed.map(Number) as [number, number, number, number];
    if (den === 0) return { ok: false, error: 'has a fraction with 0 at the bottom' };
    return { ok: true, value: whole + num / den };
  }

  const fraction = FRACTION.exec(text);
  if (fraction) {
    const [, num, den] = fraction.map(Number) as [number, number, number];
    if (den === 0) return { ok: false, error: 'has a fraction with 0 at the bottom' };
    return { ok: true, value: num / den };
  }

  if (/^\d+,\d{1,2}$/.test(text)) return { ok: false, error: 'uses a comma for decimals; use a dot, e.g. 2.5' };
  return { ok: false, error: 'must be a number, e.g. 12, 12.5 or 3 1/2' };
}

export function validateNumber(raw: string, rules: NumberRules): ParseResult | { ok: true; value: null } {
  const parsed = parseNumberInput(raw);
  if (!parsed.ok) return { ok: false, error: `${rules.label} ${parsed.error}.` };
  if (parsed.value === null) {
    return rules.required ? { ok: false, error: `${rules.label} is required.` } : parsed;
  }
  const value = parsed.value;
  if (!Number.isFinite(value)) return { ok: false, error: `${rules.label} is too large.` };
  if (rules.allowZero === false && value === 0) return { ok: false, error: `${rules.label} must be more than 0.` };
  if (rules.min !== undefined && value < rules.min) {
    return { ok: false, error: `${rules.label} must be at least ${rules.min}.` };
  }
  if (rules.max !== undefined && value > rules.max) {
    return { ok: false, error: `${rules.label} must be ${rules.max} or less.` };
  }
  return { ok: true, value };
}
