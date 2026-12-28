/**
 * Calculators added after launch (December 2026). Every expected number is
 * worked out by hand in the test name or comment.
 */
import { describe, expect, it } from 'vitest';
import { BLOCKS_PER_80LB_BAG, concreteBlockCalculator } from '../../src/lib/calculators/concrete-block';
import { GF_CELLULOSE, OC_FIBERGLASS, R_VALUES, chartRow, insulationCalculator } from '../../src/lib/calculators/insulation';
import { MUD_PER_AREA, SHEETS, TAPE_PER_AREA, drywallCalculator } from '../../src/lib/calculators/drywall';
import { BASE_TONS_PER_CUYD, SAND_TONS_PER_CUYD, paverCalculator } from '../../src/lib/calculators/paver';
import { GROUT_BAG_VOLUME, TROWELS, groutCalculator, jointShare } from '../../src/lib/calculators/grout';
import { BRICK_TYPES, BRICKS_PER_80LB_BAG, brickCalculator, brickFace } from '../../src/lib/calculators/brick';
import { BAR_SIZES, barsAcross, kgPerMetre, planRuns, rebarCalculator } from '../../src/lib/calculators/rebar';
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

describe('concrete block calculator', () => {
  const wall = { wallType: 'cmu', length: '20', height: '4', blockLength: '16', blockHeight: '8', perBag: '13', waste: '5' };
  const srw = { wallType: 'retaining', length: '20', height: '2', wallBlockLength: '12', wallBlockHeight: '4', wallBlockDepth: '12', waste: '5' };

  it('QUIKRETE yield: 13 blocks per 80 lb bag', () => expect(BLOCKS_PER_80LB_BAG).toBe(13));

  it('20 × 4 ft, 16 × 8 in blocks, 5%: 80 × 1.05 = 84 ÷ 0.8889 = 94.5 → 95 blocks; 95 ÷ 13 = 7.3 → 8 bags', () => {
    const r = run(concreteBlockCalculator, wall);
    expect(r.primary[0]?.value).toBe(95);
    expect(r.primary[1]?.value).toBe(8);
    expect(detail(r, 'Blocks without extra')).toBe(90); // 80 ÷ 0.8889 = 90 exactly
    expect(detail(r, 'Courses')).toBe(6); // 48 ÷ 8
    expect(detail(r, 'Blocks per 100 sq ft')).toBeCloseTo(112.5, 9);
  });

  it('no extra: exactly 90 blocks → 90 ÷ 13 = 6.9 → 7 bags', () => {
    const r = run(concreteBlockCalculator, { ...wall, waste: '0' });
    expect(r.primary[0]?.value).toBe(90);
    expect(r.primary[1]?.value).toBe(7);
  });

  it('openings: 80 − 21 sq ft door = 59 sq ft × 1.05 = 61.95 ÷ 0.8889 = 69.7 → 70 blocks', () => {
    expect(run(concreteBlockCalculator, { ...wall, openings: '21' }).primary[0]?.value).toBe(70);
  });

  it('openings larger than the wall give 0 blocks, not a negative number', () => {
    const r = run(concreteBlockCalculator, { ...wall, openings: '500' });
    expect(r.primary[0]?.value).toBe(0);
    expect(r.primary[1]?.value).toBe(0);
  });

  it('feet and inches: 20 ft 6 in × 4 ft = 82 sq ft, no extra ÷ 0.8889 = 92.25 → 93 blocks', () => {
    expect(run(concreteBlockCalculator, { ...wall, length__in: '6', waste: '0' }).primary[0]?.value).toBe(93);
  });

  it('half-high 16 × 4 in blocks: 80 ÷ 0.4444 = 180 blocks with no extra', () => {
    expect(run(concreteBlockCalculator, { ...wall, blockHeight: '4', waste: '0' }).primary[0]?.value).toBe(180);
  });

  it('metric 6 × 1.2 m, 40 × 20 cm, 5%: 7.56 ÷ 0.08 = 94.5 → 95 blocks, 12.5 per m²', () => {
    const r = run(concreteBlockCalculator, { ...wall, length: '6', height: '1.2', blockLength: '40', blockHeight: '20' }, 'metric');
    expect(r.primary[0]?.value).toBe(95);
    expect(r.primary[1]?.value).toBe(8);
    expect(detail(r, 'Blocks per m²')).toBeCloseTo(12.5, 9);
  });

  it('a different bag yield: 95 blocks at 30 per bag = 3.2 → 4 bags', () => {
    expect(run(concreteBlockCalculator, { ...wall, perBag: '30' }).primary[1]?.value).toBe(4);
  });

  it('retaining wall 20 ft × 2 ft, 12 × 4 in: 6 rows × 20 = 120, +5% = 126 blocks; base 20 × 2 × 0.5 = 20 cu ft = 0.741 cu yd', () => {
    const r = run(concreteBlockCalculator, srw);
    expect(r.primary[0]?.value).toBe(126);
    expect(r.primary[1]?.value).toBeCloseTo(20 / 27, 9);
    expect(detail(r, 'Rows')).toBe(6);
    expect(detail(r, 'Blocks per row')).toBe(20);
    expect(detail(r, 'Cap')).toBeUndefined();
  });

  it('page example and table: 30 × 3 ft, 12 × 4 in, 12 in caps, 5% → 284 blocks, 30 caps, 30 cu ft base; table rows 10/20/50 ft', () => {
    const r = run(concreteBlockCalculator, { ...srw, length: '30', height: '3', capLength: '12' });
    expect(r.primary[0]?.value).toBe(284);
    expect(detail(r, 'Cap blocks')).toBe(30);
    expect(r.primary[1]?.value).toBeCloseTo(30 / 27, 9);
    const table: [string, string, number][] = [['10', '2', 63], ['10', '3', 95], ['20', '3', 189], ['30', '2', 189], ['50', '2', 315], ['50', '3', 473]];
    for (const [length, height, blocks] of table) expect(run(concreteBlockCalculator, { ...srw, length, height }).primary[0]?.value).toBe(blocks);
  });

  it('retaining wall rounds rows and blocks per row up: 2 ft 2 in high → 7 rows; 20 ft 6 in long → 21 per row; caps 246 ÷ 16 = 15.4 → 16', () => {
    const r = run(concreteBlockCalculator, { ...srw, height__in: '2', length__in: '6', capLength: '16', waste: '0' });
    expect(detail(r, 'Rows')).toBe(7);
    expect(detail(r, 'Blocks per row')).toBe(21);
    expect(r.primary[0]?.value).toBe(147);
    expect(detail(r, 'Cap blocks')).toBe(16);
  });

  it('retaining wall metric 6 m × 0.6 m, 30 × 10 cm, 30 cm deep: 6 rows × 20 = 120 → 126; base 6 × 0.6 × 0.1524 = 0.5486 m³', () => {
    const r = run(concreteBlockCalculator, { ...srw, length: '6', height: '0.6', wallBlockLength: '30', wallBlockHeight: '10', wallBlockDepth: '30' }, 'metric');
    expect(r.primary[0]?.value).toBe(126);
    expect(r.primary[1]?.value).toBeCloseTo(6 * 0.6 * 0.1524, 9);
  });

  it('only validates the fields of the chosen wall type', () => {
    // A retaining wall does not need CMU block sizes, and the reverse.
    expect(errors(concreteBlockCalculator, { ...srw, blockLength: '' }).blockLength).toBeUndefined();
    expect(errors(concreteBlockCalculator, { ...wall, wallBlockLength: '' }).wallBlockLength).toBeUndefined();
  });

  it('rejects zero, negative and text sizes', () => {
    expect(errors(concreteBlockCalculator, { ...wall, length: '0' }).length).toMatch(/more than 0/);
    expect(errors(concreteBlockCalculator, { ...wall, height: '-2' }).height).toMatch(/negative/);
    expect(errors(concreteBlockCalculator, { ...wall, blockLength: 'big' }).blockLength).toMatch(/number/);
    expect(errors(concreteBlockCalculator, { ...srw, wallBlockHeight: '0' }).wallBlockHeight).toMatch(/more than 0/);
    expect(errors(concreteBlockCalculator, { ...wall, perBag: '0' }).perBag).toBeTruthy();
  });

  it('the wall area line is in sq ft: 80', () => {
    expect(detail(run(concreteBlockCalculator, wall), 'Wall area')).toBeCloseTo(80, 9);
  });
});

describe('insulation calculator', () => {
  const attic = { type: 'fiberglass', shape: 'rectangle', length: '40', width: '25', rValue: '49', waste: '5' };

  it('charts: coverage = 1,000 ÷ bags for fiberglass; cellulose uses sq ft per bag; more R needs more bags', () => {
    expect(chartRow('fiberglass', '49').sqftPerBag).toBe(40);
    expect(chartRow('fiberglass', '38').sqftPerBag).toBeCloseTo(1000 / 19, 9);
    expect(chartRow('cellulose', '38').sqftPerBag).toBe(19);
    for (let i = 1; i < R_VALUES.length; i++) {
      const lo = R_VALUES[i - 1]!;
      const hi = R_VALUES[i]!;
      expect(OC_FIBERGLASS[hi].bagsPer1000).toBeGreaterThan(OC_FIBERGLASS[lo].bagsPer1000);
      expect(OC_FIBERGLASS[hi].inches).toBeGreaterThan(OC_FIBERGLASS[lo].inches);
      expect(GF_CELLULOSE[hi].sqftPerBag).toBeLessThan(GF_CELLULOSE[lo].sqftPerBag);
      expect(GF_CELLULOSE[hi].inches).toBeGreaterThan(GF_CELLULOSE[lo].inches);
    }
  });

  it('AttiCat FAQ: R-38 = 19 bags per 1,000 sq ft, so 1,500 sq ft = 28.5 → 29 bags', () => {
    expect(OC_FIBERGLASS['38'].bagsPer1000).toBe(19);
    expect(run(insulationCalculator, { ...attic, length: '50', width: '30', rValue: '38', waste: '0' }).primary[0]?.value).toBe(29);
  });

  it('fiberglass R-49, 1,000 sq ft + 5% = 1,050 ÷ 40 = 26.25 → 27 bags, 17 in deep', () => {
    const r = run(insulationCalculator, attic);
    expect(r.primary[0]?.value).toBe(27);
    expect(r.primary[1]?.value).toBeCloseTo(17, 9);
    expect(r.primary[1]?.unit).toBe('in');
    expect(detail(r, 'Bags without extra')).toBe(25);
  });

  it('fiberglass R-30, no extra: 1,000 ÷ 66.67 = 15 bags exactly', () => {
    expect(run(insulationCalculator, { ...attic, rValue: '30', waste: '0' }).primary[0]?.value).toBe(15);
  });

  it('cellulose R-38: 1,050 ÷ 19.0 = 55.3 → 56 bags, 11.2 in', () => {
    const r = run(insulationCalculator, { ...attic, type: 'cellulose', rValue: '38' });
    expect(r.primary[0]?.value).toBe(56);
    expect(r.primary[1]?.value).toBeCloseTo(11.2, 9);
  });

  it('own chart: 1,050 ÷ 35 sq ft per bag = 30 bags exactly, no depth line', () => {
    const r = run(insulationCalculator, { ...attic, type: 'custom', bagCoverage: '35' });
    expect(r.primary[0]?.value).toBe(30);
    expect(r.primary).toHaveLength(1);
  });

  it('batts: 500 sq ft ÷ 87.18 = 5.7 → 6 packages; with 5% = 525 ÷ 87.18 = 6.02 → 7', () => {
    const wall = { type: 'batts', shape: 'rectangle', length: '50', width: '10', packCoverage: '87.18' };
    expect(run(insulationCalculator, { ...wall, waste: '0' }).primary[0]?.value).toBe(6);
    expect(run(insulationCalculator, { ...wall, waste: '5' }).primary[0]?.value).toBe(7);
  });

  it('metric: 12 × 8 m = 96 m² + 5% = 100.8; fiberglass R-49: 40 sq ft = 3.716 m² per bag → 27.1 → 28 bags, 43.2 cm deep', () => {
    const r = run(insulationCalculator, { ...attic, length: '12', width: '8' }, 'metric');
    expect(r.primary[0]?.value).toBe(28);
    expect(r.primary[1]?.value).toBeCloseTo(43.18, 9);
    expect(r.primary[1]?.unit).toBe('cm');
  });

  it('metric batts: 100.8 ÷ 8.1 = 12.4 → 13 packages', () => {
    expect(run(insulationCalculator, { type: 'batts', shape: 'rectangle', length: '12', width: '8', packCoverage: '8.1', waste: '5' }, 'metric').primary[0]?.value).toBe(13);
  });

  it('a circle and a triangle work too: triangle 40 × 25 ÷ 2 = 500 sq ft at R-49 no extra = 12.5 → 13 bags', () => {
    expect(run(insulationCalculator, { ...attic, shape: 'triangle', base: '40', triHeight: '25', waste: '0' }).primary[0]?.value).toBe(13);
  });

  it('rejects zero area and zero coverage, and ignores fields of other types', () => {
    expect(errors(insulationCalculator, { ...attic, length: '0' }).length).toMatch(/more than 0/);
    expect(errors(insulationCalculator, { ...attic, type: 'custom', bagCoverage: '0' }).bagCoverage).toBeTruthy();
    expect(errors(insulationCalculator, { ...attic, type: 'batts', packCoverage: 'lots' }).packCoverage).toMatch(/number/);
    expect(errors(insulationCalculator, { ...attic, packCoverage: '' }).packCoverage).toBeUndefined();
  });
});

describe('drywall calculator', () => {
  const room = { surface: 'room', length: '12', width: '10', height: '8', ceiling: 'yes', doors: '1', windows: '1', sheet: '4x8', waste: '10', bucket: '4.5' };

  it('USG rates: 9.4 gal and 370 ft per 1,000 sq ft = 38.3 L and 121.4 m per 100 m²', () => {
    expect(fromBase(MUD_PER_AREA * toBase(1000, 'sqft'), 'gal')).toBeCloseTo(9.4, 9);
    expect(MUD_PER_AREA * 100 * 1000).toBeCloseTo(38.3, 1);
    expect(TAPE_PER_AREA * 100).toBeCloseTo(121.4, 1);
  });

  it('sheet areas: 32, 40, 48 sq ft and 2.88 m²', () => {
    expect(fromBase(SHEETS['4x8']!.area, 'sqft')).toBeCloseTo(32, 9);
    expect(fromBase(SHEETS['4x12']!.area, 'sqft')).toBeCloseTo(48, 9);
    expect(SHEETS['1200x2400']!.area).toBeCloseTo(2.88, 12);
  });

  it('12 × 10 × 8 ft room + ceiling − door − window = 437 sq ft; × 1.1 ÷ 32 = 15.02 → 16 sheets; 4.11 gal → 1 bucket; 161.7 ft tape', () => {
    const r = run(drywallCalculator, room);
    expect(r.primary[0]?.value).toBe(16);
    expect(r.primary[1]?.value).toBe(1);
    expect(detail(r, 'Area to cover')).toBeCloseTo(437, 9);
    expect(detail(r, 'Joint compound (mud)')).toBeCloseTo(4.1078, 4);
    expect(detail(r, 'Paper joint tape')).toBeCloseTo(161.69, 2);
    expect(detail(r, 'Sheets without extra')).toBe(14); // 437 ÷ 32 = 13.66
  });

  it('walls only: 352 − 35 = 317 sq ft × 1.1 = 348.7 ÷ 32 = 10.9 → 11 sheets', () => {
    expect(run(drywallCalculator, { ...room, ceiling: 'no' }).primary[0]?.value).toBe(11);
  });

  it('4 × 12 ft sheets: 480.7 ÷ 48 = 10.01 → 11 sheets', () => {
    expect(run(drywallCalculator, { ...room, sheet: '4x12' }).primary[0]?.value).toBe(11);
  });

  it('single wall 16 × 8 ft, no openings, 4 × 12: 140.8 ÷ 48 = 2.93 → 3 sheets; no extra 128 ÷ 32 = 4 exactly', () => {
    const wall = { surface: 'wall', wallWidth: '16', height: '8', doors: '0', windows: '0', sheet: '4x12', waste: '10', bucket: '4.5' };
    expect(run(drywallCalculator, wall).primary[0]?.value).toBe(3);
    expect(run(drywallCalculator, { ...wall, sheet: '4x8', waste: '0' }).primary[0]?.value).toBe(4);
  });

  it('a big room needs several buckets: 30 × 20 × 10 ft + ceiling = 1,600 sq ft − 35 = 1,565 → 14.71 gal → 4 buckets', () => {
    expect(run(drywallCalculator, { ...room, length: '30', width: '20', height: '10' }).primary[1]?.value).toBe(4);
  });

  it('metric 4 × 3 × 2.4 m room + ceiling: 42.35 m² × 1.1 ÷ 2.88 = 16.2 → 17 sheets; 16.2 L mud → 1 bucket of 17 L; 51.4 m tape', () => {
    const r = run(drywallCalculator, { ...room, length: '4', width: '3', height: '2.4', sheet: '1200x2400', bucket: '17' }, 'metric');
    expect(r.primary[0]?.value).toBe(17);
    expect(r.primary[1]?.value).toBe(1);
    expect(detail(r, 'Joint compound (mud)')).toBeCloseTo(42.3483936 * MUD_PER_AREA * 1000, 9);
    expect(detail(r, 'Paper joint tape')).toBeCloseTo(51.41, 1);
  });

  it('openings bigger than the area give 0 sheets and a warning', () => {
    const r = run(drywallCalculator, { surface: 'wall', wallWidth: '3', height: '7', doors: '2', windows: '0', sheet: '4x8', waste: '10', bucket: '4.5' });
    expect(r.primary[0]?.value).toBe(0);
    expect(r.notes?.join(' ')).toMatch(/larger than the area/);
  });

  it('rejects zero sizes, negative doors and text', () => {
    expect(errors(drywallCalculator, { ...room, height: '0' }).height).toMatch(/more than 0/);
    expect(errors(drywallCalculator, { ...room, doors: '-1' }).doors).toBeTruthy();
    expect(errors(drywallCalculator, { ...room, length: 'ten' }).length).toMatch(/number/);
    expect(errors(drywallCalculator, { ...room, bucket: '0' }).bucket).toBeTruthy();
  });
});

describe('paver calculator: base and sand by patio size table', () => {
  const p = { shape: 'rectangle', paverLength: '8', paverWidth: '4', waste: '10', depth: '6', sand: '1', sandBag: '0.5' };
  it('12 × 12 ft: base 2.67 cu yd / 4.80 tons, sand 0.44 cu yd / 0.64 tons, 24 bags (matches the page table)', () => {
    const r = run(paverCalculator, { ...p, length: '12', width: '12' });
    expect(BASE_TONS_PER_CUYD).toBe(1.8);
    expect(r.primary[1]?.value).toBeCloseTo(72 / 27, 9);
    expect(detail(r, 'Base weight')).toBeCloseTo((72 / 27) * 1.8, 9);
    expect(detail(r, 'Bedding sand')).toBeCloseTo(12 / 27, 9);
    expect(detail(r, 'Bags of bedding sand')).toBe(24);
  });
  it('20 × 20 ft: 7.41 cu yd base, 1.23 cu yd sand, 67 bags', () => {
    const r = run(paverCalculator, { ...p, length: '20', width: '20' });
    expect((r.primary[1]?.value ?? 0).toFixed(2)).toBe('7.41');
    expect((detail(r, 'Bedding sand') ?? 0).toFixed(2)).toBe('1.23');
    expect(detail(r, 'Bags of bedding sand')).toBe(67);
  });
});

describe('paver calculator: paver sand', () => {
  const patio = { shape: 'rectangle', length: '12', width: '10', paverLength: '8', paverWidth: '4', waste: '10', depth: '6', sand: '1', sandBag: '0.5', jointCoverage: '75' };

  it('sand density 1.45 tons per cu yd', () => expect(SAND_TONS_PER_CUYD).toBe(1.45));

  it('120 sq ft at 1 in = 10 cu ft = 0.370 cu yd × 1.45 = 0.537 tons; ÷ 0.5 cu ft = 20 bags; joint 120 ÷ 75 = 1.6 → 2 bags', () => {
    const r = run(paverCalculator, patio);
    expect(r.primary[0]?.value).toBe(594);
    expect(detail(r, 'Bedding sand')).toBeCloseTo(10 / 27, 9);
    expect(detail(r, 'Sand weight')).toBeCloseTo((10 / 27) * 1.45, 9);
    expect(detail(r, 'Bags of bedding sand')).toBe(20);
    expect(detail(r, 'Bags of joint sand')).toBe(2);
  });

  it('2 in bed: 20 cu ft → 40 bags; 100 sq ft at 1 in = 8.33 cu ft → 17 bags', () => {
    expect(detail(run(paverCalculator, { ...patio, sand: '2' }), 'Bags of bedding sand')).toBe(40);
    expect(detail(run(paverCalculator, { ...patio, length: '10', width: '10' }), 'Bags of bedding sand')).toBe(17);
  });

  it('no joint sand line when the coverage is left empty; 0 sand gives 0 bags', () => {
    const r = run(paverCalculator, { ...patio, jointCoverage: '', sand: '0' });
    expect(detail(r, 'Bags of joint sand')).toBeUndefined();
    expect(detail(r, 'Bags of bedding sand')).toBe(0);
    expect(detail(r, 'Sand weight')).toBe(0);
  });

  it('metric 4 × 3 m, 2.5 cm: 0.3 m³ = 300 L ÷ 14 L = 21.4 → 22 bags; 0.3 m³ × 1.72 t/m³ = 0.516 t; joint 12 ÷ 7 = 1.7 → 2', () => {
    const r = run(paverCalculator, { ...patio, length: '4', width: '3', paverLength: '20', paverWidth: '10', depth: '15', sand: '2.5', sandBag: '14', jointCoverage: '7' }, 'metric');
    expect(detail(r, 'Bags of bedding sand')).toBe(22);
    expect(detail(r, 'Sand weight')).toBeCloseTo(0.3 * (1.45 * 907.18474 / 0.764554857984) / 1000, 9);
    expect(detail(r, 'Bags of joint sand')).toBe(2);
  });

  it('rejects a zero bag size and a tiny joint coverage', () => {
    expect(errors(paverCalculator, { ...patio, sandBag: '0' }).sandBag).toBeTruthy();
    expect(errors(paverCalculator, { ...patio, jointCoverage: '1' }).jointCoverage).toBeTruthy();
  });
});

describe('grout and thinset calculator', () => {
  const floor = { shape: 'rectangle', length: '12', width: '10', tileLength: '12', tileWidth: '12', thickness: '3/8', joint: '1/8', trowel: '1/4x3/8', waste: '10' };

  it('joint share of 12 × 12 in tile with 1/8 in joints: (147.0156 − 144) ÷ 147.0156 = 2.0513%', () => {
    expect(jointShare(12, 12, 0.125)).toBeCloseTo(3.015625 / 147.015625, 12);
  });

  it('385 cu in per 25 lb bag reproduces the Polyblend Plus chart within 5% (12 × 12 × 3/8 in: 348, 177, 92 sq ft)', () => {
    const bagIn3 = fromBase(GROUT_BAG_VOLUME, 'cuin');
    expect(bagIn3).toBeCloseTo(385, 9);
    for (const [j, chart] of [[0.125, 348], [0.25, 177], [0.5, 92]] as const) {
      const perSqFt = jointShare(12, 12, j) * 0.375 * 144; // cu in of joint per sq ft
      const coverage = bagIn3 / perSqFt;
      expect(Math.abs(coverage - chart) / chart).toBeLessThan(0.05);
      expect(coverage).toBeLessThanOrEqual(chart + 1e-9); // never promises more than the chart
    }
  });

  it('12 × 10 ft, 12 × 12 × 3/8 in, 1/8 in: 132.9 cu in + 10% = 146.2 → 1 bag (9.49 lb); thin-set 132 ÷ 60 = 2.2 → 3 bags', () => {
    const r = run(groutCalculator, floor);
    expect(r.primary[0]?.value).toBe(1);
    expect(r.primary[1]?.value).toBe(3);
    const vol = 17280 * jointShare(12, 12, 0.125) * 0.375 * 1.1;
    expect(detail(r, 'Grout volume')).toBeCloseTo(vol, 6);
    expect(detail(r, 'Grout powder')).toBeCloseTo((vol / 385) * 25, 6);
  });

  it('4 1/4 in wall tile, 200 sq ft, 1/4 × 1/4 trowel: 446.1 cu in ÷ 385 = 1.16 → 2 bags; 220 ÷ 90 = 2.4 → 3 thin-set', () => {
    const r = run(groutCalculator, { ...floor, length: '20', width: '10', tileLength: '4.25', tileWidth: '4.25', thickness: '1/4', trowel: '1/4x1/4' });
    expect(r.primary[0]?.value).toBe(2);
    expect(r.primary[1]?.value).toBe(3);
  });

  it('wider joints use more grout: 1/2 in joints on the 12 × 10 ft floor = 552 cu in ÷ 385 → 2 bags', () => {
    const r = run(groutCalculator, { ...floor, joint: '1/2', waste: '0' });
    expect(detail(r, 'Grout volume')).toBeCloseTo(17280 * jointShare(12, 12, 0.5) * 0.375, 6);
    expect(r.primary[0]?.value).toBe(2);
  });

  it('trowels: 90, 60 and 42 sq ft per bag; 1/2 × 1/2 on 132 sq ft = 3.14 → 4 bags; own coverage 33 → 4 bags', () => {
    expect(fromBase(TROWELS['1/4x1/4']!.coverage, 'sqft')).toBeCloseTo(90, 9);
    expect(fromBase(TROWELS['1/2x1/2']!.coverage, 'sqft')).toBeCloseTo(42, 9);
    expect(run(groutCalculator, { ...floor, trowel: '1/2x1/2' }).primary[1]?.value).toBe(4);
    expect(run(groutCalculator, { ...floor, trowel: 'custom', thinsetCoverage: '33' }).primary[1]?.value).toBe(4);
  });

  it('metric 4 × 3 m, 30 × 30 cm × 10 mm, 3 mm: 2.36 L + 10% = 2.60 L → 1 bag; 13.2 ÷ 5.574 = 2.37 → 3 thin-set; weight in kg', () => {
    const r = run(groutCalculator, { ...floor, length: '4', width: '3', tileLength: '30', tileWidth: '30', thickness: '10', joint: '3' }, 'metric');
    expect(r.primary[0]?.value).toBe(1);
    expect(r.primary[1]?.value).toBe(3);
    expect(detail(r, 'Grout volume')).toBeCloseTo(12 * jointShare(0.3, 0.3, 0.003) * 0.01 * 1.1 * 1000, 6);
    expect(r.details[0]?.unit).toBe('kg');
  });

  it('rejects zero joint, zero thickness and text', () => {
    expect(errors(groutCalculator, { ...floor, joint: '0' }).joint).toBeTruthy();
    expect(errors(groutCalculator, { ...floor, thickness: '0' }).thickness).toBeTruthy();
    expect(errors(groutCalculator, { ...floor, tileLength: 'big' }).tileLength).toMatch(/number/);
    expect(errors(groutCalculator, { ...floor, thinsetCoverage: '' }).thinsetCoverage).toBeUndefined();
  });
});

describe('brick calculator', () => {
  const wall = { length: '20', height: '3', brickType: 'modular', wythes: '1', perBag: '37', waste: '5' };

  it('BIA Table 4 counts and QUIKRETE yield', () => {
    expect(BRICKS_PER_80LB_BAG).toBe(37);
    expect(BRICK_TYPES.modular?.per100sqft).toBe(675);
    expect(BRICK_TYPES.standard?.per100sqft).toBe(655);
    expect(BRICK_TYPES.queen?.per100sqft).toBe(550);
    expect(BRICK_TYPES.king?.per100sqft).toBe(455);
    // modular face: 100 sq ft ÷ 675 = 8 × 2 2/3 in = 21.33 sq in
    expect(fromBase(brickFace(BRICK_TYPES.modular!), 'sqin')).toBeCloseTo(21.333, 3);
  });

  it('20 × 3 ft modular wall, 5% extra: 63 sq ft × 6.75 = 425.25 → 426 bricks, 426 ÷ 37 = 11.5 → 12 bags', () => {
    const r = run(brickCalculator, wall);
    expect(r.primary[0]?.value).toBe(426);
    expect(r.primary[1]?.value).toBe(12);
    expect(detail(r, 'Bricks without extra')).toBe(405);
    // 405 ÷ 1000 × 8.1 = 3.2805 cu ft
    expect(detail(r, 'Mortar volume')).toBeCloseTo(3.2805, 4);
  });

  it('two bricks thick doubles the face: 126 × 6.75 = 850.5 → 851 bricks, 851 ÷ 37 = 23 bags exactly', () => {
    const r = run(brickCalculator, { ...wall, wythes: '2' });
    expect(r.primary[0]?.value).toBe(851);
    expect(r.primary[1]?.value).toBe(23);
  });

  it('openings are subtracted and never below zero', () => {
    // 60 − 20 = 40 sq ft, no extra: 40 × 6.75 = 270
    expect(run(brickCalculator, { ...wall, openings: '20', waste: '0' }).primary[0]?.value).toBe(270);
    expect(run(brickCalculator, { ...wall, openings: '500' }).primary[0]?.value).toBe(0);
  });

  it('standard brick, no extra: 60 × 6.55 = 393', () => {
    expect(run(brickCalculator, { ...wall, brickType: 'standard', waste: '0' }).primary[0]?.value).toBe(393);
  });

  it('UK brick, 5 × 1 m, 5% extra: 5.25 m² ÷ (0.225 × 0.075) = 311.1 → 312 bricks, 9 bags', () => {
    const r = run(brickCalculator, { ...wall, length: '5', height: '1', brickType: 'uk' }, 'metric');
    expect(r.primary[0]?.value).toBe(312);
    expect(r.primary[1]?.value).toBe(9);
    expect(detail(r, 'Bricks per m²')).toBeCloseTo(59.259, 3);
    expect(detail(r, 'Mortar volume')).toBeUndefined();
  });

  it('own size: 8 × 2.625 in face, 60 sq ft, no extra = 8640 ÷ 21 = 411.4 → 412', () => {
    const r = run(brickCalculator, { ...wall, brickType: 'custom', brickLength: '8', brickHeight: '2.625', waste: '0' });
    expect(r.primary[0]?.value).toBe(412);
  });

  it('own size needs both dimensions; hidden for other types', () => {
    expect(errors(brickCalculator, { ...wall, brickType: 'custom', brickLength: '', brickHeight: '2.625' })).toHaveProperty('brickLength');
    expect(errors(brickCalculator, { ...wall, brickLength: '' })).toEqual({});
  });
});

describe('rebar calculator', () => {
  const slab = { length: '20', width: '20', spacing: '12', cover: '3', barSize: '4', stock: '20', lap: '0', waste: '0' };

  it('nominal bar weights (NCDOT Figure 10-1) and the kg/m conversion', () => {
    expect(BAR_SIZES['3']?.lbPerFt).toBe(0.376);
    expect(BAR_SIZES['4']?.lbPerFt).toBe(0.668);
    expect(BAR_SIZES['5']?.lbPerFt).toBe(1.043);
    expect(BAR_SIZES['8']?.lbPerFt).toBe(2.67);
    expect(kgPerMetre(BAR_SIZES['4']!)).toBeCloseTo(0.99409, 4);
  });

  it('bars across a grid: ⌈width ÷ spacing⌉ + 1', () => {
    expect(barsAcross(toBase(234, 'in'), toBase(12, 'in'))).toBe(21);
    expect(barsAcross(toBase(114, 'in'), toBase(18, 'in'))).toBe(8);
    // exact multiple: 120 ÷ 12 = 10 spaces + 1
    expect(barsAcross(toBase(120, 'in'), toBase(12, 'in'))).toBe(11);
    expect(barsAcross(0, 1)).toBe(0);
  });

  it('runs: pieces cut from stock bars, or joined with laps', () => {
    const ft = (x: number) => toBase(x, 'ft');
    expect(planRuns(11, ft(9.5), ft(20), 0).stockBars).toBe(6);
    expect(planRuns(21, ft(19.5), ft(20), 0).stockBars).toBe(21);
    const long = planRuns(16, ft(29.5), ft(20), ft(2));
    expect(long.pieces).toBe(2);
    expect(fromBase(long.lengthWithLaps, 'ft')).toBeCloseTo(31.5, 6);
    expect(long.stockBars).toBe(32);
  });

  it('20 × 20 ft, #4 at 12 in, 3 in clearance: 42 bars, 819 ft, 547.1 lb, 441 crossings', () => {
    const r = run(rebarCalculator, slab);
    expect(r.primary[0]?.value).toBe(42);
    expect(r.primary[1]?.value).toBeCloseTo(547.092, 2);
    expect(detail(r, 'Total length of rebar')).toBeCloseTo(819, 6);
    expect(detail(r, 'Crossings to tie')).toBe(441);
  });

  it('30 × 15 ft with a 24 in lap: 63 bars, 953.5 ft', () => {
    const r = run(rebarCalculator, { ...slab, length: '30', width: '15', lap: '24' });
    expect(r.primary[0]?.value).toBe(63);
    expect(detail(r, 'Total length of rebar')).toBeCloseTo(953.5, 6);
  });

  it('long runs without a lap get a note; extra % rounds up', () => {
    const r = run(rebarCalculator, { ...slab, length: '30', width: '15' });
    expect(r.notes?.some((n) => n.includes('lap length'))).toBe(true);
    expect(run(rebarCalculator, { ...slab, waste: '10' }).primary[0]?.value).toBe(47);
  });

  it('metric: 6 × 6 m at 30 cm, 7.5 cm clearance, 6 m bars: 42 bars, 245.7 m, 244.2 kg', () => {
    const r = run(rebarCalculator, { ...slab, length: '6', width: '6', spacing: '30', cover: '7.5', stock: '6' }, 'metric');
    expect(r.primary[0]?.value).toBe(42);
    expect(detail(r, 'Total length of rebar')).toBeCloseTo(245.7, 6);
    expect(r.primary[1]?.value).toBeCloseTo(245.7 * 0.99409, 1);
  });

  it('clearance too large or lap as long as the bar gives 0 with a note', () => {
    const a = run(rebarCalculator, { ...slab, length: '0.5', width: '0.5' });
    expect(a.primary[0]?.value).toBe(0);
    expect(a.notes?.length).toBeGreaterThan(0);
    expect(run(rebarCalculator, { ...slab, stock: '10', lap: '120' }).primary[0]?.value).toBe(0);
  });
});
