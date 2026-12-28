/**
 * Deck Calculator: deck boards, joists and deck screws for a rectangular deck.
 *  - rows of boards = (deck width + gap) ÷ (board width + gap), rounded up
 *    (the last row has no gap after it); boards run along the deck length
 *  - board length needed = rows × deck length; boards = that × (1 + waste) ÷ board length, rounded up
 *  - joists = deck length ÷ joist spacing, rounded up, + 1 (one at each end)
 *  - screws = rows × joists × 2 (DCA 6: two fasteners per board at each joist)
 * Sources: geometry; awc-dca6 (≈1/8 in gap, 2 fasteners per joist, 12/16/24 in spacings).
 * The 10% waste default is OUR planning figure.
 */
import { bagsForVolume, withExtra } from '../formulas/bulk';
import { toBase } from '../units/catalog';
import { countLine, line, num, show } from './result';
import { extraField, MAX_PLAN_LENGTH } from './shared';
import type { CalculatorDefinition, CalculatorResult } from './types';

export function rowsOfBoards(deckWidth: number, boardWidth: number, gap: number): number {
  return Math.max(1, Math.ceil((deckWidth + gap) / (boardWidth + gap) - 1e-9));
}
export function joistCount(deckLength: number, spacing: number): number {
  return Math.ceil(deckLength / spacing - 1e-9) + 1;
}

export const deckCalculator: CalculatorDefinition = {
  id: 'deck',
  fields: [
    {
      kind: 'number',
      name: 'length',
      label: 'Deck length (the way the boards run)',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '16', metric: '5' },
      required: true,
      allowZero: false,
      max: toBase(100, 'ft'),
    },
    {
      kind: 'number',
      name: 'width',
      label: 'Deck width (across the boards)',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '12', metric: '3.6' },
      required: true,
      allowZero: false,
      max: MAX_PLAN_LENGTH,
    },
    {
      kind: 'number',
      name: 'boardWidth',
      label: 'Deck board width (actual)',
      hint: 'The real width, not the name: a “2×6” or “5/4×6” board is about 5½ in wide.',
      unit: { imperial: 'in', metric: 'mm' },
      defaultValue: { imperial: '5.5', metric: '140' },
      required: true,
      allowZero: false,
      min: toBase(1, 'in'),
      max: toBase(12, 'in'),
    },
    {
      kind: 'number',
      name: 'gap',
      label: 'Gap between boards',
      hint: 'The AWC deck guide (DCA 6) says about 1/8 in. Follow your decking maker’s advice.',
      unit: { imperial: 'in', metric: 'mm' },
      defaultValue: { imperial: '1/8', metric: '3' },
      required: true,
      min: 0,
      max: toBase(1, 'in'),
    },
    {
      kind: 'number',
      name: 'boardLength',
      label: 'Length of the boards you buy',
      unit: { imperial: 'ft', metric: 'm' },
      defaultValue: { imperial: '16', metric: '4.8' },
      required: true,
      allowZero: false,
      min: toBase(2, 'ft'),
      max: toBase(24, 'ft'),
    },
    {
      kind: 'number',
      name: 'spacing',
      label: 'Joist spacing (centre to centre)',
      hint: 'Common spacings are 12, 16 and 24 in. The joist size and span tables in your local code decide what is allowed, and some decking needs 12 in.',
      unit: { imperial: 'in', metric: 'cm' },
      defaultValue: { imperial: '16', metric: '40' },
      required: true,
      allowZero: false,
      min: toBase(6, 'in'),
      max: toBase(32, 'in'),
    },
    extraField({
      label: 'Extra for cuts and defects',
      hint: 'Our planning default is 10%. Use more for diagonal decking or picture-frame borders.',
      defaultValue: '10',
    }),
  ],

  compute({ numbers, system }): CalculatorResult {
    const len = system === 'imperial' ? 'ft' : 'm';
    const small = system === 'imperial' ? 'in' : 'mm';
    const sq = system === 'imperial' ? 'sqft' : 'm2';
    const steps: string[] = [];
    const L = numbers.length ?? 0;
    const W = numbers.width ?? 0;
    const bw = numbers.boardWidth ?? toBase(5.5, 'in');
    const gap = numbers.gap ?? 0;
    const bl = numbers.boardLength ?? toBase(16, 'ft');
    const spacing = numbers.spacing ?? toBase(16, 'in');
    const extraPct = numbers.waste ?? 0;

    const area = L * W;
    steps.push(`Deck area = ${show(L, len)} × ${show(W, len)} = ${show(area, sq, 1)}.`);
    const rows = rowsOfBoards(W, bw, gap);
    steps.push(`Rows of boards = (${show(W, small, 1)} + ${show(gap, small, 3)}) ÷ (${show(bw, small, 2)} + ${show(gap, small, 3)}) = ${num((W + gap) / (bw + gap), 2)}, rounded up to ${rows}.`);
    const run = rows * L;
    steps.push(`Board length needed = ${rows} rows × ${show(L, len)} = ${show(run, len, 1)}.`);
    const total = withExtra(run, extraPct);
    if (extraPct > 0) steps.push(`Add ${num(extraPct, 1)}% extra: ${show(run, len, 1)} × ${num(1 + extraPct / 100, 3)} = ${show(total, len, 1)}.`);
    const boards = bagsForVolume(total, bl);
    steps.push(`Boards = ${show(total, len, 1)} ÷ ${show(bl, len)} per board = ${num(total / bl, 2)}, rounded up to ${boards} boards.`);
    const joists = joistCount(L, spacing);
    steps.push(`Joists = ${show(L, small, 1)} ÷ ${show(spacing, small, 1)} spacing, rounded up, + 1 = ${joists} joists, each about ${show(W, len)} long.`);
    const screws = rows * joists * 2;
    steps.push(`Deck screws = ${rows} rows × ${joists} joists × 2 = ${screws}.`);

    return {
      primary: [countLine(`Deck boards (${show(bl, len)} long)`, boards, 'boards'), countLine('Joists', joists, 'joists')],
      details: [
        countLine('Deck screws (2 per board at each joist)', screws, 'screws'),
        countLine('Rows of boards', rows, 'rows'),
        line('Total board length (with extra)', total, len, 1),
        line('Deck area', area, sq, 1),
      ],
      steps,
      notes: [
        'This is a materials estimate, not a structural design. Joist size, span, beams, posts, footings, ledger attachment and guards must follow your local code (in the US, often based on the AWC DCA 6 guide) or an engineer.',
      ],
    };
  },
};
