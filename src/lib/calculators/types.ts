/**
 * Shared shape for every calculator.
 *
 * A calculator is a list of fields plus a pure `compute` function.
 *  - Number fields are typed by the visitor in the unit of the chosen unit
 *    system (e.g. ft in imperial, m in metric). Before `compute` runs, every
 *    number is converted to its SI base unit (m, m², m³, kg), so each formula
 *    is written once and works for both unit systems.
 *  - Choice fields (drop-downs) pass their selected value as text.
 *  - Fields can be shown only for some choices (e.g. slab vs column inputs).
 *
 * Pages render the fields with <CalculatorForm>; the browser script validates
 * input, calls `compute`, and shows the result. The same `compute` is unit-tested.
 */
import type { UnitId } from '../units/catalog';

export type UnitSystem = 'imperial' | 'metric';

export interface ShowWhen {
  /** Name of a choice field. */
  field: string;
  /** The field is shown (and validated) only when that choice has one of these values. */
  values: string[];
}

interface BaseField {
  /** Form field name, also the key passed to compute(). */
  name: string;
  /** Visible label. Also used in error messages, e.g. "Length is required." */
  label: string;
  /** Short help text shown under the label. */
  hint?: string;
  showWhen?: ShowWhen;
}

export interface NumberFieldDefinition extends BaseField {
  kind: 'number';
  /** Unit the visitor types in, per unit system. */
  unit: Record<UnitSystem, UnitId>;
  /**
   * Imperial only: show two boxes, feet and inches (unit.imperial must be 'ft').
   * In metric a single box is shown.
   */
  feetAndInches?: boolean;
  required?: boolean;
  /** When false, 0 is rejected (a slab cannot be 0 inches thick). Default true. */
  allowZero?: boolean;
  /** Limits in the SI base unit of the field (m, m², m³, kg, or the plain number). */
  min?: number;
  max?: number;
  /** Value filled in when the page loads, per unit system (as typed text). */
  defaultValue?: Partial<Record<UnitSystem, string>>;
}

export interface ChoiceOption {
  value: string;
  label: string;
}

export interface ChoiceFieldDefinition extends BaseField {
  kind: 'choice';
  options: ChoiceOption[];
  /** Selected when the page loads. Must be one of the option values. */
  defaultValue: string;
}

export type FieldDefinition = NumberFieldDefinition | ChoiceFieldDefinition;

export interface CalculatorInput {
  /** Number fields in SI base units. Missing optional fields are absent. */
  numbers: Record<string, number>;
  /** Choice fields by name. */
  choices: Record<string, string>;
  system: UnitSystem;
}

export interface ResultLine {
  label: string;
  /** Value already converted to the display unit. */
  value: number;
  /** Unit text shown after the number, e.g. "cu yd" or "bags". */
  unit: string;
  /** Decimal places for display. */
  decimals: number;
}

export interface CalculatorResult {
  /** The main answer(s), shown large. Usually the same quantity in both unit systems. */
  primary: ResultLine[];
  /** Supporting figures: purchase amounts, waste allowance, other units. */
  details: ResultLine[];
  /** Plain-English, step-by-step explanation with the visitor's own numbers. */
  steps: string[];
  /** Important cautions for these inputs (e.g. "risers over 7 3/4 in exceed the IRC limit"). */
  notes?: string[];
}

export interface CalculatorDefinition {
  id: string;
  fields: FieldDefinition[];
  compute(input: CalculatorInput): CalculatorResult;
}
