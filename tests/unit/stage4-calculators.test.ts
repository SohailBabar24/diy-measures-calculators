/**
 * Roofing, Deck, Fence, Paver and Board Foot calculators. Every expected number
 * is worked out by hand in the test name or comment.
 */
import { describe, expect, it } from 'vitest';
import { BOARD_FOOT, boardFootCalculator } from '../../src/lib/calculators/board-foot';
import { deckCalculator, joistCount, rowsOfBoards } from '../../src/lib/calculators/deck';
import { fenceCalculator, fenceSections } from '../../src/lib/calculators/fence';
import { paverCalculator } from '../../src/lib/calculators/paver';
import { roofingCalculator, SQUARE } from '../../src/lib/calculators/roofing';
import type { CalculatorDefinition } from '../../src/lib/calculators/types';
import { validateForm } from '../../src/lib/calculators/validate';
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

describe('roofing calculator', () => {
  const roof = { length: '40', width: '30', method: 'pitch', pitch: '6', waste: '10', bundleCoverage: '33.3' };
  it('a square is exactly 100 sq ft = 9.290304 m²', () => expect(SQUARE).toBeCloseTo(9.290304, 9));
  it('40 × 30 ft at 6/12: 1,200 × 1.1180 = 1,341.6 sq ft; +10% = 1,475.8 = 14.76 squares; ÷ 33.3 = 44.3 → 45 bundles', () => {
    const r = run(roofingCalculator, roof);
    expect(r.primary[0]?.value).toBe(45);
    expect(r.primary[1]?.value).toBeCloseTo(1200 * Math.sqrt(1.25) * 1.1, 6);
    expect(detail(r, 'Roofing squares')).toBeCloseTo((1200 * Math.sqrt(1.25) * 1.1) / 100, 6);
    expect(detail(r, 'Roof area before waste')).toBeCloseTo(1341.6408, 3);
    expect(detail(r, 'Footprint')).toBeCloseTo(1200, 9);
  });
  it('a flat roof (pitch 0) equals the footprint and gets a low-slope note', () => {
    const r = run(roofingCalculator, { ...roof, pitch: '0', waste: '0' });
    expect(detail(r, 'Roof area before waste')).toBeCloseTo(1200, 9);
    expect(r.notes?.[0]).toMatch(/low-slope/);
  });
  it('12/12 pitch (45°): roof factor √2 = 1.4142', () => {
    expect(detail(run(roofingCalculator, { ...roof, pitch: '12' }), 'Roof factor')).toBeCloseTo(Math.SQRT2, 9);
  });
  it('metric 12 × 9 m at 25°: 108 ÷ cos 25° = 119.16 m², +10% = 131.08 ÷ 3.1 = 42.3 → 43 bundles', () => {
    const r = run(roofingCalculator, { length: '12', width: '9', method: 'angle', angle: '25', waste: '10', bundleCoverage: '3.1' }, 'metric');
    expect(r.primary[0]?.value).toBe(43);
    expect(r.primary[1]?.value).toBeCloseTo((108 / Math.cos((25 * Math.PI) / 180)) * 1.1, 6);
  });
  it('rejects a zero length, a pitch above 24 and a tiny bundle coverage', () => {
    expect(errors(roofingCalculator, { ...roof, length: '0' }).length).toMatch(/more than 0/);
    expect(errors(roofingCalculator, { ...roof, pitch: '30' }).pitch).toMatch(/or less/);
    expect(errors(roofingCalculator, { ...roof, bundleCoverage: '2' }).bundleCoverage).toMatch(/at least/);
  });
});

describe('deck calculator', () => {
  const deck = { length: '16', width: '12', boardWidth: '5.5', gap: '1/8', boardLength: '16', spacing: '16', waste: '10' };
  it('rows: (144 + 0.125) ÷ 5.625 = 25.6 → 26; an exact fit is not rounded up', () => {
    expect(rowsOfBoards(144, 5.5, 0.125)).toBe(26);
    expect(rowsOfBoards(55, 5.5, 0)).toBe(10);
  });
  it('joists: 192 ÷ 16 = 12, + 1 = 13; 200 ÷ 16 = 12.5 → 13, + 1 = 14', () => {
    expect(joistCount(192, 16)).toBe(13);
    expect(joistCount(200, 16)).toBe(14);
  });
  it('16 × 12 ft: 26 rows × 16 ft = 416 ft, +10% = 457.6 ÷ 16 = 28.6 → 29 boards, 13 joists, 676 screws', () => {
    const r = run(deckCalculator, deck);
    expect(r.primary[0]?.value).toBe(29);
    expect(r.primary[1]?.value).toBe(13);
    expect(detail(r, 'Deck screws')).toBe(676);
    expect(detail(r, 'Rows')).toBe(26);
    expect(detail(r, 'Deck area')).toBeCloseTo(192, 9);
  });
  it('metric 5 × 3.6 m, 140 mm boards, 3 mm gap, 4.8 m boards, 40 cm joists: 26 rows, 30 boards, 14 joists', () => {
    const r = run(deckCalculator, { length: '5', width: '3.6', boardWidth: '140', gap: '3', boardLength: '4.8', spacing: '40', waste: '10' }, 'metric');
    expect(r.primary[0]?.value).toBe(30);
    expect(r.primary[1]?.value).toBe(14);
  });
  it('rejects a zero board width, a negative gap and joists over 32 in apart', () => {
    expect(errors(deckCalculator, { ...deck, boardWidth: '0' }).boardWidth).toMatch(/more than 0/);
    expect(errors(deckCalculator, { ...deck, gap: '-1' }).gap).toMatch(/negative/);
    expect(errors(deckCalculator, { ...deck, spacing: '48' }).spacing).toMatch(/or less/);
  });
});

describe('fence calculator', () => {
  const fence = { length: '100', height: '6', spacing: '8', rails: '3', picketWidth: '5.5', gap: '0' };
  it('sections round up; an exact fit does not: 96 ÷ 8 = 12, 100 ÷ 8 → 13', () => {
    expect(fenceSections(96, 8)).toBe(12);
    expect(fenceSections(100, 8)).toBe(13);
  });
  it('100 ft, 8 ft spacing: 13 sections, 14 posts, 39 rails, 1,200 ÷ 5.5 = 218.2 → 219 pickets, 9 ft posts', () => {
    const r = run(fenceCalculator, fence);
    expect(r.primary[0]?.value).toBe(14);
    expect(r.primary[1]?.value).toBe(219);
    expect(detail(r, 'Rails')).toBe(39);
    expect(detail(r, 'Post length')).toBeCloseTo(9, 9);
  });
  it('picket fence with a 2 in gap: 1,200 ÷ 7.5 = 160 pickets exactly', () => {
    expect(run(fenceCalculator, { ...fence, gap: '2' }).primary[1]?.value).toBe(160);
  });
  it('metric 30 m, 2.4 m spacing, 140 mm boards: 14 posts, 30,000 ÷ 140 = 214.3 → 215 pickets, 2.7 m posts', () => {
    const r = run(fenceCalculator, { length: '30', height: '1.8', spacing: '2.4', rails: '3', picketWidth: '140', gap: '0' }, 'metric');
    expect(r.primary[0]?.value).toBe(14);
    expect(r.primary[1]?.value).toBe(215);
    expect(detail(r, 'Post length')).toBeCloseTo(2.7, 9);
  });
  it('rejects a zero length, 0 rails and a post spacing over 12 ft', () => {
    expect(errors(fenceCalculator, { ...fence, length: '0' }).length).toMatch(/more than 0/);
    expect(errors(fenceCalculator, { ...fence, rails: '0' }).rails).toBeTruthy();
    expect(errors(fenceCalculator, { ...fence, spacing: '20' }).spacing).toMatch(/or less/);
  });
});

describe('paver calculator', () => {
  const patio = { shape: 'rectangle', length: '12', width: '10', paverLength: '8', paverWidth: '4', waste: '10', depth: '6', sand: '1' };
  it('12 × 10 ft, 8 × 4 in pavers, 10%: 132 ÷ 0.2222 = 594 exactly; base 60 cu ft = 2.22 cu yd ≈ 4.0 tons; sand 10 cu ft', () => {
    const r = run(paverCalculator, patio);
    expect(r.primary[0]?.value).toBe(594);
    expect(r.primary[1]?.value).toBeCloseTo(60 / 27, 9);
    expect(detail(r, 'Base weight')).toBeCloseTo((60 / 27) * 1.8, 9);
    expect(detail(r, 'Bedding sand')).toBeCloseTo(10 / 27, 9);
    expect(detail(r, 'Pavers without extra')).toBe(540);
  });
  it('no sand: 0 is allowed and gives 0', () => {
    expect(detail(run(paverCalculator, { ...patio, sand: '0' }), 'Bedding sand')).toBe(0);
  });
  it('metric 4 × 3 m, 20 × 10 cm, 15 cm base, 2.5 cm sand: 660 pavers, 1.8 m³ base, 0.3 m³ sand', () => {
    const r = run(paverCalculator, { ...patio, length: '4', width: '3', paverLength: '20', paverWidth: '10', depth: '15', sand: '2.5' }, 'metric');
    expect(r.primary[0]?.value).toBe(660);
    expect(r.primary[1]?.value).toBeCloseTo(1.8, 9);
    expect(detail(r, 'Bedding sand')).toBeCloseTo(0.3, 9);
  });
  it('edge restraint: 12 × 10 ft = 44 ft perimeter, 6 ft sections → 8, spikes 44 + 1 = 45', () => {
    const r = run(paverCalculator, { ...patio, sectionLength: '6' });
    expect(detail(r, 'Edge restraint length')).toBeCloseTo(44, 9);
    expect(detail(r, 'Restraint sections (6 ft)')).toBe(8);
    expect(detail(r, 'Spikes (about 1 per ft)')).toBe(45);
  });
  it('edge restraint: 12 ft against the house leaves 32 ft → 6 sections, 33 spikes', () => {
    const r = run(paverCalculator, { ...patio, sectionLength: '6', wallEdge: '12' });
    expect(detail(r, 'Edge restraint length')).toBeCloseTo(32, 9);
    expect(detail(r, 'Restraint sections (6 ft)')).toBe(6);
    expect(detail(r, 'Spikes (about 1 per ft)')).toBe(33);
  });
  it('edge restraint: 10 ft circle = 31.42 ft → 6 sections, 33 spikes; triangle gives none', () => {
    const r = run(paverCalculator, { ...patio, shape: 'circle', diameter: '10', sectionLength: '6' });
    expect(detail(r, 'Edge restraint length')).toBeCloseTo(Math.PI * 10, 9);
    expect(detail(r, 'Restraint sections (6 ft)')).toBe(6);
    expect(detail(r, 'Spikes (about 1 per ft)')).toBe(33);
    const t = run(paverCalculator, { ...patio, shape: 'triangle', base: '10', triHeight: '8', sectionLength: '6' });
    expect(t.details.some((d) => d.label.startsWith('Edge restraint'))).toBe(false);
  });
  it('edge restraint metric: 4 × 3 m = 14 m, 1.8 m sections → 8, spikes 46 + 1 = 47', () => {
    const r = run(paverCalculator, { ...patio, length: '4', width: '3', paverLength: '20', paverWidth: '10', depth: '15', sand: '2.5', sectionLength: '1.8' }, 'metric');
    expect(detail(r, 'Edge restraint length')).toBeCloseTo(14, 9);
    expect(detail(r, 'Restraint sections (1.8 m)')).toBe(8);
    expect(detail(r, 'Spikes (about 1 per ft)')).toBe(47);
  });
  it('rejects a zero paver size and a negative sand depth', () => {
    expect(errors(paverCalculator, { ...patio, paverLength: '0' }).paverLength).toMatch(/more than 0/);
    expect(errors(paverCalculator, { ...patio, sand: '-1' }).sand).toMatch(/negative/);
  });
});

describe('board foot calculator', () => {
  const board = { thickness: '2', width: '6', length: '8', quantity: '1' };
  it('1 board foot = 144 cu in = 0.00235974 m³', () => {
    expect(BOARD_FOOT).toBeCloseTo(144 * 0.0254 ** 3, 12);
    expect(fromBase(toBase(1, 'boardft'), 'cuin')).toBeCloseTo(144, 9);
  });
  it('2 × 6 × 8 ft = 2 × 6 × 8 ÷ 12 = 8 board ft; ten = 80', () => {
    expect(run(boardFootCalculator, board).primary[0]?.value).toBeCloseTo(8, 9);
    expect(run(boardFootCalculator, { ...board, quantity: '10' }).primary[0]?.value).toBeCloseTo(80, 9);
  });
  it('1 × 12 in × 1 ft = 1 board ft, with feet and inches: 2 × 6 × 8 ft 6 in = 8.5', () => {
    expect(run(boardFootCalculator, { thickness: '1', width: '12', length: '1', quantity: '1' }).primary[0]?.value).toBeCloseTo(1, 9);
    expect(run(boardFootCalculator, { ...board, length__in: '6' }).primary[0]?.value).toBeCloseTo(8.5, 9);
  });
  it('price: 80 board ft at 4.25 per board ft = 340.00', () => {
    expect(detail(run(boardFootCalculator, { ...board, quantity: '10', price: '4.25' }), 'Estimated cost')).toBeCloseTo(340, 9);
  });
  it('metric 50 × 150 mm × 2.4 m = 0.018 m³ = 7.628 board ft; at 600 per m³ = 10.80', () => {
    const r = run(boardFootCalculator, { thickness: '50', width: '150', length: '2.4', quantity: '1', price: '600' }, 'metric');
    expect(r.primary[0]?.value).toBeCloseTo(0.018, 12);
    expect(r.primary[1]?.value).toBeCloseTo(0.018 / BOARD_FOOT, 9);
    expect(detail(r, 'Estimated cost')).toBeCloseTo(10.8, 9);
  });
  it('rejects zero thickness, 0 pieces and text', () => {
    expect(errors(boardFootCalculator, { ...board, thickness: '0' }).thickness).toMatch(/more than 0/);
    expect(errors(boardFootCalculator, { ...board, quantity: '0' }).quantity).toBeTruthy();
    expect(errors(boardFootCalculator, { ...board, width: 'six' }).width).toMatch(/number/);
  });
});
