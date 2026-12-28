/**
 * Small helpers that calculators use to build result lines and explanation text.
 */
import { formatTrimmed } from '../format';
import { fromBase, unitInfo, type UnitId } from '../units/catalog';
import type { ResultLine } from './types';

/** A result line from a value in SI base units, shown in `unit`. */
export function line(label: string, baseValue: number, unit: UnitId, decimals = 2): ResultLine {
  return { label, value: fromBase(baseValue, unit), unit: unitInfo(unit).symbol, decimals };
}

/** A result line for a plain count, e.g. 12 bags. */
export function countLine(label: string, count: number, unitText: string): ResultLine {
  return { label, value: count, unit: unitText, decimals: 0 };
}

/**
 * Formats a base-unit value in `unit` for explanation text, with up to
 * `decimals` places and no trailing zeros, e.g. "2.47 cu yd", "10 ft".
 */
export function show(baseValue: number, unit: UnitId, decimals = 2): string {
  const symbol = unitInfo(unit).symbol;
  return `${formatTrimmed(fromBase(baseValue, unit), decimals)}${symbol === '%' ? '%' : symbol ? ` ${symbol}` : ''}`;
}

/** Formats a plain number for explanation text (no trailing zeros). */
export function num(value: number, decimals = 2): string {
  return formatTrimmed(value, decimals);
}
