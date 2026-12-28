/**
 * Mulch, Paint, Tile, Stair and Roof Pitch calculators. Every expected number is
 * worked out by hand in the test name or comment.
 */
import { describe, expect, it } from 'vitest';
import { mulchCalculator } from '../../src/lib/calculators/mulch';
import { DOOR_AREA, WINDOW_AREA, paintCalculator } from '../../src/lib/calculators/paint';
import { angleFromSlope, roofFactor, roofPitchCalculator, slopeFromAngle } from '../../src/lib/calculators/roof-pitch';
import { riserCount, stairCalculator } from '../../src/lib/calculators/stair';
import { tileCalculator, tileCoverage } from '../../src/lib/calculators/tile';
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

describe('mulch calculator', () => {
  const bed = { shape: 'rectangle', length: '20', width: '5', depth: '3', quantity: '1', waste: '0', bagSize: '2' };
  it('20 × 5 ft × 3 in = 25 cu ft = 0.926 cu yd → 12.5 bags of 2 cu ft, rounded up to 13', () => {
    const r = run(mulchCalculator, bed);
    expect(r.primary[0]?.value).toBe(13);
    expect(r.primary[1]?.value).toBeCloseTo(25 / 27, 9);
    expect(detail(r, 'Volume in cubic feet')).toBeCloseTo(25, 9);
  });
  it('two beds and 10% extra: 55 cu ft → 27.5 bags → 28', () => {
    expect(run(mulchCalculator, { ...bed, quantity: '2', waste: '10' }).primary[0]?.value).toBe(28);
  });
  it('3 cu ft bags: 25 ÷ 3 = 8.33 → 9 bags', () => {
    expect(run(mulchCalculator, { ...bed, bagSize: '3' }).primary[0]?.value).toBe(9);
  });
  it('metric 6 × 1.5 m × 7.5 cm = 0.675 m³ = 675 L → 13.5 bags of 50 L → 14', () => {
    const r = run(mulchCalculator, { shape: 'rectangle', length: '6', width: '1.5', depth: '7.5', quantity: '1', waste: '0', bagSize: '50' }, 'metric');
    expect(r.primary[0]?.value).toBe(14);
    expect(r.primary[1]?.value).toBeCloseTo(0.675, 9);
    expect(detail(r, 'Volume in litres')).toBeCloseTo(675, 6);
  });
  it('exact multiple of the bag size is not rounded up: 9 × 4 ft × 2 in = 6 cu ft = 3 bags', () => {
    expect(run(mulchCalculator, { ...bed, length: '9', width: '4', depth: '2' }).primary[0]?.value).toBe(3);
  });
  it('rejects zero depth, negative and empty bag size', () => {
    expect(errors(mulchCalculator, { ...bed, depth: '0' }).depth).toMatch(/more than 0/);
    expect(errors(mulchCalculator, { ...bed, bagSize: '-2' }).bagSize).toMatch(/negative/);
    expect(errors(mulchCalculator, { ...bed, bagSize: '' }).bagSize).toMatch(/required/);
  });
});

describe('paint calculator', () => {
  const room = { surface: 'room', length: '12', width: '10', height: '8', ceiling: 'no', doors: '1', windows: '1', coats: '2', coverage: '350', condition: 'smooth' };
  it('door = 36 × 80 in = 20 sq ft; window = 3 × 5 ft = 15 sq ft', () => {
    expect(fromBase(DOOR_AREA, 'sqft')).toBeCloseTo(20, 9);
    expect(fromBase(WINDOW_AREA, 'sqft')).toBeCloseTo(15, 9);
  });
  it('12 × 10 ft room, 8 ft walls: 352 − 35 = 317 sq ft × 2 coats = 634 ÷ 350 = 1.811 gal → buy 2', () => {
    const r = run(paintCalculator, room);
    expect(r.primary[0]?.unit).toBe('gal');
    expect(r.primary[0]?.value).toBeCloseTo(634 / 350, 9);
    expect(r.primary[1]?.value).toBeCloseTo((634 / 350) * 3.785411784, 6);
    expect(detail(r, 'Whole gallons')).toBe(2);
    expect(detail(r, 'Area to paint')).toBeCloseTo(317, 9);
  });
  it('ceiling too: (317 + 120) × 2 = 874 ÷ 350 = 2.497 gal', () => {
    expect(run(paintCalculator, { ...room, ceiling: 'yes' }).primary[0]?.value).toBeCloseTo(874 / 350, 9);
  });
  it('textured surface reduces coverage by 15%: 634 ÷ 297.5 = 2.131 gal', () => {
    expect(run(paintCalculator, { ...room, condition: 'textured' }).primary[0]?.value).toBeCloseTo(634 / 297.5, 9);
  });
  it('rough surface reduces coverage by 25%: 634 ÷ 262.5 = 2.415 gal', () => {
    expect(run(paintCalculator, { ...room, condition: 'rough' }).primary[0]?.value).toBeCloseTo(634 / 262.5, 9);
  });
  it('one wall 12 × 8 ft, no openings, one coat: 96 ÷ 350 = 0.274 gal', () => {
    const r = run(paintCalculator, { surface: 'wall', wallWidth: '12', height: '8', doors: '0', windows: '0', coats: '1', coverage: '350', condition: 'smooth' });
    expect(r.primary[0]?.value).toBeCloseTo(96 / 350, 9);
  });
  it('metric 4 × 3 m, 2.4 m walls: 33.6 − 1.8581 − 1.3935 = 30.348 m² × 2 = 60.697 ÷ 8.6 = 7.058 L', () => {
    const r = run(paintCalculator, { ...room, length: '4', width: '3', height: '2.4', coverage: '8.6' }, 'metric');
    expect(r.primary[0]?.unit).toBe('L');
    expect(r.primary[0]?.value).toBeCloseTo((2 * (33.6 - 1.8580608 - 1.3935456)) / 8.6, 6);
    expect(detail(r, 'Whole litres')).toBe(8);
  });
  it('openings larger than the wall give 0 and a warning, not a negative amount', () => {
    const r = run(paintCalculator, { surface: 'wall', wallWidth: '3', height: '7', doors: '2', windows: '0', coats: '1', coverage: '350', condition: 'smooth' });
    expect(r.primary[0]?.value).toBe(0);
    expect(r.notes?.[0]).toMatch(/larger than the wall/);
  });
  it('rejects 0 coats, more than 5 coats and fractional-looking text', () => {
    expect(errors(paintCalculator, { ...room, coats: '0' }).coats).toBeTruthy();
    expect(errors(paintCalculator, { ...room, coats: '6' }).coats).toMatch(/or less/);
    expect(errors(paintCalculator, { ...room, coverage: 'lots' }).coverage).toMatch(/number/);
  });
});

describe('tile calculator', () => {
  const floor = { shape: 'rectangle', length: '12', width: '10', tileLength: '12', tileWidth: '12', joint: '1/8', waste: '10', perBox: '' };
  it('tile coverage = (L + joint) × (W + joint)', () => expect(tileCoverage(2, 3, 0.5)).toBe(8.75));
  it('12 × 10 ft, 12 in tiles, 1/8 in joint, 10%: 132 sq ft ÷ 1.0209 sq ft = 129.3 → 130 tiles', () => {
    const r = run(tileCalculator, floor);
    expect(r.primary[0]?.value).toBe(130);
    expect(detail(r, 'Tiles without extra')).toBe(118); // 120 ÷ 1.0209 = 117.5 → 118
  });
  it('10 tiles per box: 130 ÷ 10 = 13 boxes', () => {
    expect(detail(run(tileCalculator, { ...floor, perBox: '10' }), 'Boxes')).toBe(13);
  });
  it('no joint, no extra: 120 sq ft of 1 sq ft tiles = exactly 120 (no float round-up)', () => {
    expect(run(tileCalculator, { ...floor, joint: '0', waste: '0' }).primary[0]?.value).toBe(120);
  });
  it('metric 3 × 2 m, 30 cm tiles, 3 mm joint, 10%: 6.6 ÷ 0.091809 = 71.9 → 72 tiles', () => {
    const r = run(tileCalculator, { ...floor, length: '3', width: '2', tileLength: '30', tileWidth: '30', joint: '3' }, 'metric');
    expect(r.primary[0]?.value).toBe(72);
  });
  it('tiles per sq ft chart (1/8 in joint): 100 sq ft + 10% needs 931 / 423 / 108 / 55 / 49 / 28 tiles for 4, 6, 12, 12×24, 18, 24 in', () => {
    const sizes: [string, string, number][] = [['4', '4', 931], ['6', '6', 423], ['12', '12', 108], ['12', '24', 55], ['18', '18', 49], ['24', '24', 28]];
    for (const [l, w, n] of sizes) {
      expect(run(tileCalculator, { ...floor, length: '10', width: '10', tileLength: l, tileWidth: w }).primary[0]?.value).toBe(n);
    }
  });
  it('tiles per m² chart (3 mm joint): 10 m² + 10% needs 267 / 120 / 61 / 31 tiles for 20, 30, 30×60, 60 cm', () => {
    const sizes: [string, string, number][] = [['20', '20', 267], ['30', '30', 120], ['30', '60', 61], ['60', '60', 31]];
    for (const [l, w, n] of sizes) {
      expect(run(tileCalculator, { ...floor, length: '5', width: '2', tileLength: l, tileWidth: w, joint: '3' }, 'metric').primary[0]?.value).toBe(n);
    }
  });
  it('rejects a zero tile size and a joint over 1 in', () => {
    expect(errors(tileCalculator, { ...floor, tileLength: '0' }).tileLength).toMatch(/more than 0/);
    expect(errors(tileCalculator, { ...floor, joint: '2' }).joint).toMatch(/or less/);
  });
});

describe('stair calculator', () => {
  const us = { totalRise: '9', maxRiser: '7.75', tread: '10' };
  it('riser count rounds up, but not for float noise', () => {
    expect(riserCount(108, 7.75)).toBe(14);
    expect(riserCount(7.75 * 14, 7.75)).toBe(14);
    expect(riserCount(1, 7.75)).toBe(1);
  });
  it('9 ft rise, 7¾ in max: 108 ÷ 7.75 = 13.9 → 14 risers of 7.714 in, 13 treads, 130 in run, 37.65°', () => {
    const r = run(stairCalculator, us);
    expect(r.primary[0]?.value).toBe(14);
    expect(r.primary[1]?.value).toBeCloseTo(108 / 14, 9); // result lines are in display units
    expect(detail(r, 'Treads')).toBe(13);
    expect(detail(r, 'Total run')).toBeCloseTo(130 / 12, 9); // ft
    expect(detail(r, 'Stair angle')).toBeCloseTo((Math.atan(108 / 14 / 10) * 180) / Math.PI, 9);
    expect(detail(r, 'Stringer')).toBeCloseTo(Math.hypot(108, 130) / 12, 9); // ft
    expect(r.notes).toHaveLength(1); // only the "codes differ" note
  });
  it('warns when the riser is above 7¾ in or the tread is below 10 in (US)', () => {
    const r = run(stairCalculator, { totalRise: '9', maxRiser: '9', tread: '9' });
    expect(r.primary[0]?.value).toBe(12); // 108 ÷ 9 = 12 risers of 9 in
    expect(r.notes?.join(' ')).toMatch(/taller than 7¾ in/);
    expect(r.notes?.join(' ')).toMatch(/shallower than 10 in/);
  });
  it('metric 270 cm rise, 220 mm max: 2700 ÷ 220 = 12.3 → 13 risers of 207.7 mm, 12 treads × 250 = 3 m', () => {
    const r = run(stairCalculator, { totalRise: '270', maxRiser: '220', tread: '250' }, 'metric');
    expect(r.primary[0]?.value).toBe(13);
    expect(r.primary[1]?.value).toBeCloseTo(2700 / 13, 9); // mm
    expect(detail(r, 'Total run')).toBeCloseTo(3, 9); // m
    expect(detail(r, '2 × rise')).toBeCloseTo((2 * 2700) / 13 + 250, 9); // 665.4
    expect(r.notes).toHaveLength(1);
  });
  it('metric warnings: 260 cm, 220 mm, going 220 → 216.7 mm risers, 44.6° (> 42°)', () => {
    const r = run(stairCalculator, { totalRise: '260', maxRiser: '220', tread: '220' }, 'metric');
    expect(r.notes?.join(' ')).toMatch(/42°/);
  });
  it('rejects a zero rise and a riser limit under 4 in', () => {
    expect(errors(stairCalculator, { ...us, totalRise: '0' }).totalRise).toMatch(/more than 0/);
    expect(errors(stairCalculator, { ...us, maxRiser: '3' }).maxRiser).toMatch(/at least 4 in/);
  });
});

describe('roof pitch calculator', () => {
  it('trigonometry helpers', () => {
    expect(angleFromSlope(1)).toBeCloseTo(45, 12);
    expect(slopeFromAngle(45)).toBeCloseTo(1, 12);
    expect(roofFactor(0.5)).toBeCloseTo(Math.sqrt(1.25), 12);
  });
  it('rise 6 in over run 12 in: 6 in 12, 26.57°, 50%, factor 1.1180', () => {
    const r = run(roofPitchCalculator, { method: 'riseRun', rise: '6', run: '12' });
    expect(r.primary[0]).toMatchObject({ unit: 'in 12' });
    expect(r.primary[0]?.value).toBeCloseTo(6, 12);
    expect(detail(r, 'Angle')).toBeCloseTo(26.56505, 5);
    expect(detail(r, 'Slope')).toBeCloseTo(50, 12);
    expect(detail(r, 'Roof factor')).toBeCloseTo(1.118034, 6);
  });
  it('rise 4 over run 8 is also 6 in 12', () => {
    expect(run(roofPitchCalculator, { method: 'riseRun', rise: '4', run: '8' }).primary[0]?.value).toBeCloseTo(6, 12);
  });
  it('pitch 12 → 45°; angle 30° → 6.928 in 12; 100% → 12 in 12', () => {
    expect(detail(run(roofPitchCalculator, { method: 'pitch', pitch: '12' }), 'Angle')).toBeCloseTo(45, 9);
    expect(run(roofPitchCalculator, { method: 'angle', angle: '30' }).primary[0]?.value).toBeCloseTo(12 * Math.tan(Math.PI / 6), 9);
    expect(run(roofPitchCalculator, { method: 'percent', percent: '100' }).primary[0]?.value).toBeCloseTo(12, 9);
  });
  it('metric shows the angle first: rise 50 cm over 100 cm = 26.57°', () => {
    const r = run(roofPitchCalculator, { method: 'riseRun', rise: '50', run: '100' }, 'metric');
    expect(r.primary[0]?.unit).toBe('°');
    expect(r.primary[0]?.value).toBeCloseTo(26.56505, 5);
  });
  it('low-slope note below 2 in 12', () => {
    expect(run(roofPitchCalculator, { method: 'pitch', pitch: '1.5' }).notes?.[0]).toMatch(/low-slope/);
    expect(run(roofPitchCalculator, { method: 'pitch', pitch: '4' }).notes).toHaveLength(0);
  });
  it('rejects a zero run and an angle above 80°', () => {
    expect(errors(roofPitchCalculator, { method: 'riseRun', rise: '6', run: '0' }).run).toMatch(/more than 0/);
    expect(errors(roofPitchCalculator, { method: 'angle', angle: '85' }).angle).toMatch(/or less/);
  });
});

it('unit sanity: 1 US gallon = 3.785411784 L', () => expect(fromBase(toBase(1, 'gal'), 'L')).toBeCloseTo(3.785411784, 9));
