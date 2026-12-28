import { describe, expect, it } from 'vitest';
import { concreteCalculator } from '../../src/lib/calculators/concrete';
import { validateForm } from '../../src/lib/calculators/validate';
import {
  METRIC_BAGS,
  PART_LOAD_BELOW_M3,
  US_BAGS,
  YIELD_M3_PER_KG,
  bagWeightKg,
  bagsNeeded,
  cylinderVolume,
  readyMixOrder,
  rectangularPourVolume,
} from '../../src/lib/formulas/concrete';
import { toBase } from '../../src/lib/units/catalog';

type Raw = Record<string, string>;
function run(raw: Raw, system: 'imperial' | 'metric') {
  const form = validateForm(concreteCalculator, raw, system);
  expect(form.valid, JSON.stringify(form.errors)).toBe(true);
  return concreteCalculator.compute(form.input);
}
const detail = (r: ReturnType<typeof run>, label: string) => r.details.find((d) => d.label === label)?.value;

describe('concrete formulas', () => {
  it('rectangle: 10 ft × 10 ft × 4 in = 33.33 cu ft', () => {
    const v = rectangularPourVolume(toBase(10, 'ft'), toBase(10, 'ft'), toBase(4, 'in'));
    expect(v / toBase(1, 'cuft')).toBeCloseTo(100 / 3, 9);
  });

  it('cylinder: 12 in diameter × 4 ft = π × 0.5² × 4 = 3.1416 cu ft', () => {
    const v = cylinderVolume(toBase(12, 'in'), toBase(4, 'ft'));
    expect(v / toBase(1, 'cuft')).toBeCloseTo(Math.PI, 9);
  });

  it('zero size gives zero volume and zero bags', () => {
    expect(rectangularPourVolume(0, 5, 1)).toBe(0);
    expect(bagsNeeded(0, US_BAGS[0]!)).toBe(0);
  });

  it('rejects negative and non-finite sizes', () => {
    expect(() => cylinderVolume(-1, 1)).toThrow(RangeError);
    expect(() => rectangularPourVolume(1, Number.NaN, 1)).toThrow(RangeError);
  });

  it('uses the published bag yields (QUIKRETE 1101): 45, 60 and 90 bags per cubic yard', () => {
    const yd3 = toBase(1, 'cuyd');
    expect(US_BAGS.map((b) => bagsNeeded(yd3, b))).toEqual([45, 60, 90]);
    expect(US_BAGS.every((b) => b.published)).toBe(true);
  });

  it('scales metric bags from the 80 lb yield and marks them as estimates', () => {
    expect(YIELD_M3_PER_KG * 1000).toBeCloseTo(0.4682, 4); // litres of concrete per kg of mix
    expect(METRIC_BAGS.map((b) => b.label)).toEqual(['30 kg', '25 kg', '20 kg']);
    expect(METRIC_BAGS.some((b) => b.published)).toBe(false);
  });
});

describe('concrete calculator', () => {
  it('slab 10 × 10 ft × 4 in, 10% extra = 1.36 cu yd, 62 bags of 80 lb', () => {
    const r = run({ shape: 'slab', length: '10', width: '10', thickness: '4', quantity: '1', waste: '10' }, 'imperial');
    expect(r.primary[0]?.unit).toBe('cu yd');
    expect(r.primary[0]?.value).toBeCloseTo(1.358, 3);
    expect(r.primary[1]?.value).toBeCloseTo(1.0383, 4); // m³
    expect(detail(r, '80 lb bags')).toBe(62);
    expect(detail(r, '60 lb bags')).toBe(82);
    expect(detail(r, '40 lb bags')).toBe(123);
    expect(detail(r, 'Volume in cubic feet')).toBeCloseTo(36.667, 3);
  });

  it('accepts feet and inches: 12 ft 6 in × 10 ft × 4 in = 41.67 cu ft before extra', () => {
    const r = run({ shape: 'slab', length: '12', length__in: '6', width: '10', thickness: '4', quantity: '1', waste: '0' }, 'imperial');
    expect(detail(r, 'Volume in cubic feet')).toBeCloseTo(41.667, 3);
  });

  it('accepts decimals and fractions: 3 1/2 in thick', () => {
    const r = run({ shape: 'slab', length: '10.5', width: '8', thickness: '3 1/2', quantity: '1', waste: '0' }, 'imperial');
    expect(detail(r, 'Volume in cubic feet')).toBeCloseTo(10.5 * 8 * (3.5 / 12), 9);
  });

  it('footing uses depth: 20 ft × 2 ft × 12 in × 2 = 80 cu ft', () => {
    const r = run({ shape: 'footing', length: '20', width: '2', depth: '12', quantity: '2', waste: '0' }, 'imperial');
    expect(detail(r, 'Volume in cubic feet')).toBeCloseTo(80, 9);
  });

  it('metric post holes: 4 × Ø25 cm × 0.6 m, 10% extra = 0.13 m³ (register example)', () => {
    const r = run({ shape: 'column', diameter: '25', height: '0.6', quantity: '4', waste: '10' }, 'metric');
    expect(r.primary[0]?.unit).toBe('m³');
    expect(r.primary[0]?.value).toBeCloseTo(0.12959, 5);
    expect(r.notes?.[0]).toMatch(/estimates/);
    expect(detail(r, '20 kg bags')).toBe(Math.ceil(0.129591 / (20 * YIELD_M3_PER_KG)));
  });

  it('metric slab 3 m × 3 m × 10 cm = 0.9 m³ before extra', () => {
    const r = run({ shape: 'slab', length: '3', width: '3', thickness: '10', quantity: '1', waste: '0' }, 'metric');
    expect(r.primary[0]?.value).toBeCloseTo(0.9, 9);
    expect(r.primary[1]?.value).toBeCloseTo(0.9 / 0.764554857984, 9);
  });

  it('0% extra leaves the volume unchanged; 50% is the maximum', () => {
    const base = { shape: 'slab', length: '10', width: '10', thickness: '4', quantity: '1' };
    expect(detail(run({ ...base, waste: '0' }, 'imperial'), 'Volume in cubic feet')).toBeCloseTo(100 / 3, 9);
    expect(validateForm(concreteCalculator, { ...base, waste: '51' }, 'imperial').errors.waste).toBe('Extra for waste and uneven ground must be 50% or less.');
  });

  it('rejects zero, negative, missing and huge inputs with clear messages', () => {
    const e = validateForm(concreteCalculator, { shape: 'slab', length: '0', width: '-1', thickness: '', quantity: '0', waste: '10' }, 'imperial').errors;
    expect(e.length).toBe('Length must be more than 0.');
    expect(e.width).toBe('Width must not be negative.');
    expect(e.thickness).toBe('Thickness is required.');
    expect(e.quantity).toBe('How many must be more than 0.');
    expect(validateForm(concreteCalculator, { shape: 'slab', length: '1001', width: '1', thickness: '4', quantity: '1', waste: '0' }, 'imperial').errors.length).toBe('Length must be 1,000 ft or less.');
  });

  it('handles a large but reasonable job without floating-point noise', () => {
    const r = run({ shape: 'slab', length: '1000', width: '1000', thickness: '12', quantity: '1', waste: '0' }, 'imperial');
    expect(detail(r, 'Volume in cubic feet')).toBeCloseTo(1_000_000, 6);
    expect(r.primary[0]?.value).toBeCloseTo(1_000_000 / 27, 6);
  });

  it('writes the working in the visitor’s units', () => {
    const r = run({ shape: 'slab', length: '10', width: '10', thickness: '4', quantity: '1', waste: '10' }, 'imperial');
    expect(r.steps).toContain('Volume of one = length × width × thickness = 10 ft × 10 ft × 0.333 ft = 33.333 cu ft.');
    expect(r.steps).toContain('Bags = total volume ÷ bag yield, rounded up: 36.667 cu ft ÷ 0.6 cu ft per 80 lb bag = 62 bags.');
    expect(r.steps.at(-1)).toBe('Ready-mix: 1.36 cu yd rounded up to the next ¼ = 1.5 cu yd. Bags instead: 62 × 80 lb = 4,960 lb of dry mix to carry and mix.');
  });
});

describe('concrete: bags or a ready-mix truck', () => {
  it('rounds the ready-mix order up to the next quarter (cu yd or m³)', () => {
    expect(readyMixOrder(toBase(1.36, 'cuyd'), 'imperial') / toBase(1, 'cuyd')).toBeCloseTo(1.5, 9);
    expect(readyMixOrder(toBase(2, 'cuyd'), 'imperial') / toBase(1, 'cuyd')).toBeCloseTo(2, 9);
    expect(readyMixOrder(1.01, 'metric')).toBeCloseTo(1.25, 9);
    expect(readyMixOrder(0, 'metric')).toBe(0);
  });

  it('part-load line is 6¼ cu yd (Cemstone 2026) and bag weight = count × bag mass', () => {
    expect(PART_LOAD_BELOW_M3 / toBase(1, 'cuyd')).toBeCloseTo(6.25, 9);
    expect(bagWeightKg(88, US_BAGS[0]!) / toBase(1, 'lb')).toBeCloseTo(7040, 6);
    expect(() => bagWeightKg(-1, US_BAGS[0]!)).toThrow(RangeError);
  });

  it('12 × 12 ft × 4 in patio, 10%: 1.96 cu yd, order 2 cu yd, 88 × 80 lb bags weighing 3.52 tons, part-load note', () => {
    const r = run({ shape: 'slab', length: '12', width: '12', thickness: '4', quantity: '1', waste: '10' }, 'imperial');
    expect(r.primary[0]!.value).toBeCloseTo(1.9556, 3);
    expect(detail(r, 'Ready-mix to order (rounded up to ¼)')).toBeCloseTo(2, 9);
    expect(detail(r, '80 lb bags')).toBe(88);
    expect(detail(r, 'Weight of 88 × 80 lb bags')).toBeCloseTo(3.52, 6);
    expect((r.notes ?? []).some((n) => n.includes('part-load charge'))).toBe(true);
  });

  it('24 × 24 ft × 4 in slab with 10% is over 6¼ cu yd: no part-load note', () => {
    const r = run({ shape: 'slab', length: '24', width: '24', thickness: '4', quantity: '1', waste: '10' }, 'imperial');
    expect(detail(r, 'Ready-mix to order (rounded up to ¼)')).toBeCloseTo(8, 9);
    expect((r.notes ?? []).some((n) => n.includes('part-load charge'))).toBe(false);
  });

  it('metric 3 × 3 m × 10 cm, 10%: 0.99 m³, order 1 m³, 30 kg bag weight in tonnes', () => {
    const r = run({ shape: 'slab', length: '3', width: '3', thickness: '10', quantity: '1', waste: '10' }, 'metric');
    expect(detail(r, 'Ready-mix to order (rounded up to ¼)')).toBeCloseTo(1, 9);
    const bags30 = detail(r, '30 kg bags')!;
    expect(detail(r, `Weight of ${bags30} × 30 kg bags`)).toBeCloseTo((bags30 * 30) / 1000, 9);
  });
});
