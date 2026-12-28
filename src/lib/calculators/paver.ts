/**
 * Paver Calculator: pavers for a patio or path, plus the compacted gravel base
 * and the sand setting bed.
 *  - pavers = area × (1 + waste %) ÷ (paver length × paver width), rounded up
 *  - base volume = area × base depth; sand volume = area × sand depth
 *  - base weight ≈ base volume × 1.80 tons per cu yd (compacted crushed stone, as in the Gravel Calculator)
 * Sources: geometry; unilock-patio-base (6–8 in base, 1 in sand for residential
 * patios); mu-g6930 (3–4 in crushed stone and 1/2 in sand for brick);
 * wisdot-weight-volume (crushed base weight). The 10% waste default is OUR planning figure.
 * Sand (paver sand):
 *  - bedding sand weight ≈ sand volume × 1.45 tons per cu yd (nm-emnrd-conversion)
 *  - bags of bedding sand = sand volume ÷ bag volume (QUIKRETE 50 lb bag = 0.5 cu ft, quikrete-sand-bag)
 *  - bags of joint (polymeric) sand = area ÷ coverage per bag from the bag
 *    (SEK PolySweep: standard pavers 75–100 sq ft per 50 lb bag, sek-polysweep)
 * Edge restraint:
 *  - restraint length = perimeter (rectangle 2 × (L + W), circle π × D) − any edge against a house or wall
 *    (ICPI Tech Spec 3: restraints go along the whole perimeter; a building wall can act as one, icpi-tech-spec-3)
 *  - sections = restraint length ÷ section length, rounded up (the section length is on the product)
 *  - spikes: one per 1 ft (30 cm) plus one at the end, the closer end of Dimex's 1 to 1 1/2 ft spacing (dimex-paver-restraint)
 *  - triangles: the perimeter needs all three sides, so the restraint lines are skipped
 */
import { bagsForVolume, weightFromVolume, withExtra } from '../formulas/bulk';
import { toBase } from '../units/catalog';
import { GRAVEL_MATERIALS } from './gravel';
import { countLine, line, num, show } from './result';
import { areaDimensionFields, areaShapeField, areaUnit, computeShapeArea, depthField, extraField, lengthUnit, smallUnit } from './shared';
import type { CalculatorDefinition, CalculatorResult } from './types';

/** Compacted crushed stone base: tons per cubic yard (as in the Gravel Calculator). */
export const BASE_TONS_PER_CUYD = GRAVEL_MATERIALS.crushed.tonsPerCuyd;
/** Spike spacing used for the spike count: 1 ft (Dimex recommends 1 to 1 1/2 ft). */
export const SPIKE_SPACING_FT = 1;
/** Sand: 1.45 short tons per cubic yard (New Mexico EMNRD conversion table). */
export const SAND_TONS_PER_CUYD = 1.45;

export const paverCalculator: CalculatorDefinition = {
  id: 'paver',
  fields: [
    areaShapeField('Shape of the patio or path'),
    ...areaDimensionFields({ length: { imperial: '12', metric: '4' }, width: { imperial: '10', metric: '3' } }),
    {
      kind: 'number',
      name: 'paverLength',
      label: 'Paver length',
      unit: { imperial: 'in', metric: 'cm' },
      defaultValue: { imperial: '8', metric: '20' },
      required: true,
      allowZero: false,
      min: toBase(1, 'in'),
      max: toBase(48, 'in'),
    },
    {
      kind: 'number',
      name: 'paverWidth',
      label: 'Paver width',
      unit: { imperial: 'in', metric: 'cm' },
      defaultValue: { imperial: '4', metric: '10' },
      required: true,
      allowZero: false,
      min: toBase(1, 'in'),
      max: toBase(48, 'in'),
    },
    extraField({
      label: 'Extra for cuts and breakage',
      hint: 'Our planning default is 10%. Use more for curves, borders or herringbone patterns.',
      defaultValue: '10',
    }),
    depthField({
      label: 'Gravel base depth (compacted)',
      hint: 'Unilock’s typical residential patio base is 6 to 8 in (150 to 200 mm). Soil, frost and driveways can need more.',
      imperial: '6',
      metric: '15',
      max: toBase(24, 'in'),
    }),
    {
      kind: 'number',
      name: 'sand',
      label: 'Sand bedding depth',
      hint: 'Unilock’s patio uses 1 in (25 mm); QUIKRETE says 1 to 2 in (25 to 50 mm). Enter 0 if you do not need sand.',
      unit: { imperial: 'in', metric: 'cm' },
      defaultValue: { imperial: '1', metric: '2.5' },
      required: true,
      min: 0,
      max: toBase(4, 'in'),
    },
    {
      kind: 'number',
      name: 'sandBag',
      label: 'Bedding sand bag size',
      hint: 'A 50 lb (22.7 kg) bag of QUIKRETE sand holds 0.5 cu ft (about 14 L). Use the size on your bag.',
      unit: { imperial: 'cuft', metric: 'L' },
      defaultValue: { imperial: '0.5', metric: '14' },
      required: false,
      allowZero: false,
      min: toBase(0.1, 'cuft'),
      max: toBase(10, 'cuft'),
    },
    {
      kind: 'number',
      name: 'jointCoverage',
      label: 'Joint sand coverage per bag (optional)',
      hint: 'From the polymeric or joint sand bag. SEK PolySweep lists 75 to 100 sq ft per 50 lb bag for standard pavers. Leave empty to skip.',
      unit: { imperial: 'sqft', metric: 'm2' },
      defaultValue: { imperial: '75', metric: '7' },
      required: false,
      allowZero: false,
      min: toBase(5, 'sqft'),
      max: toBase(500, 'sqft'),
    },
    {
      kind: 'number',
      name: 'wallEdge',
      label: 'Edge against a house or wall (optional)',
      hint: 'A building wall can hold the pavers in place, so that edge needs no restraint (ICPI). Leave empty if every edge is open.',
      unit: { imperial: 'ft', metric: 'm' },
      required: false,
      allowZero: true,
      min: 0,
      max: toBase(1000, 'ft'),
    },
    {
      kind: 'number',
      name: 'sectionLength',
      label: 'Edge restraint section length (optional)',
      hint: 'Printed on the product, for example 6 ft or 8 ft sections. Leave empty to skip the section count.',
      unit: { imperial: 'ft', metric: 'm' },
      defaultValue: { imperial: '6', metric: '1.8' },
      required: false,
      allowZero: false,
      min: toBase(1, 'ft'),
      max: toBase(100, 'ft'),
    },
  ],

  compute(input): CalculatorResult {
    const { numbers, system } = input;
    const sq = areaUnit(system);
    const small = smallUnit(system);
    const vol = system === 'imperial' ? 'cuyd' : 'm3';
    const { area, steps } = computeShapeArea(input);
    const extraPct = numbers.waste ?? 0;
    const pl = numbers.paverLength ?? 0;
    const pw = numbers.paverWidth ?? 0;

    const each = pl * pw;
    steps.push(`One paver covers ${show(pl, small)} × ${show(pw, small)} = ${show(each, system === 'imperial' ? 'sqin' : 'm2', system === 'imperial' ? 1 : 4)}.`);
    const total = withExtra(area, extraPct);
    if (extraPct > 0) steps.push(`Add ${num(extraPct, 1)}% extra: ${show(area, sq)} × ${num(1 + extraPct / 100, 3)} = ${show(total, sq)}.`);
    const pavers = bagsForVolume(total, each);
    steps.push(`Pavers = ${show(total, sq)} ÷ ${show(each, sq, 4)} = ${num(total / each, 2)}, rounded up to ${num(pavers, 0)}.`);

    const depth = numbers.depth ?? 0;
    const base = area * depth;
    steps.push(`Gravel base = ${show(area, sq)} × ${show(depth, small)} = ${show(base, vol, 2)}.`);
    const density = toBase(BASE_TONS_PER_CUYD, 'tonPerCuyd');
    const baseWeight = weightFromVolume(base, density);
    steps.push(`Base weight ≈ ${show(base, vol, 2)} × ${num(BASE_TONS_PER_CUYD, 2)} tons per cu yd = ${show(baseWeight, system === 'imperial' ? 'ton' : 't', 2)}.`);
    const sandDepth = numbers.sand ?? 0;
    const sand = area * sandDepth;
    if (sand > 0) steps.push(`Sand bed = ${show(area, sq)} × ${show(sandDepth, small)} = ${show(sand, vol, 2)}.`);
    const sandDensity = toBase(SAND_TONS_PER_CUYD, 'tonPerCuyd');
    const sandWeight = weightFromVolume(sand, sandDensity);
    const bag = numbers.sandBag ?? toBase(0.5, 'cuft');
    const bagUnit = system === 'imperial' ? 'cuft' : 'L';
    const sandBags = bagsForVolume(sand, bag);
    if (sand > 0) {
      steps.push(`Sand weight ≈ ${show(sand, vol, 2)} × ${num(SAND_TONS_PER_CUYD, 2)} tons per cu yd = ${show(sandWeight, system === 'imperial' ? 'ton' : 't', 2)}.`);
      steps.push(`Sand bags = ${show(sand, bagUnit, 2)} ÷ ${show(bag, bagUnit, 2)} per bag = ${num(sand / bag, 2)}, rounded up to ${num(sandBags, 0)} bags.`);
    }
    const jointCoverage = numbers.jointCoverage;
    let jointBags: number | undefined;
    if (jointCoverage !== undefined && jointCoverage > 0) {
      jointBags = bagsForVolume(area, jointCoverage);
      steps.push(`Joint sand = ${show(area, sq)} ÷ ${show(jointCoverage, sq)} per bag = ${num(area / jointCoverage, 2)}, rounded up to ${num(jointBags, 0)} bags.`);
    }

    // Edge restraint along the open edges.
    const len = lengthUnit(system);
    const shape = input.choices.shape ?? 'rectangle';
    let perimeter: number | undefined;
    if (shape === 'rectangle') {
      const l = numbers.length ?? 0;
      const w = numbers.width ?? 0;
      perimeter = 2 * (l + w);
      steps.push(`Perimeter = 2 × (${show(l, len)} + ${show(w, len)}) = ${show(perimeter, len, 2)}.`);
    } else if (shape === 'circle') {
      const d = numbers.diameter ?? 0;
      perimeter = Math.PI * d;
      steps.push(`Perimeter = π × ${show(d, len, 3)} = ${show(perimeter, len, 2)}.`);
    }
    const edgeLines = [];
    if (perimeter !== undefined) {
      const wall = Math.min(numbers.wallEdge ?? 0, perimeter);
      const restraint = perimeter - wall;
      if (wall > 0) steps.push(`Edge restraint = ${show(perimeter, len, 2)} − ${show(wall, len, 2)} against the wall = ${show(restraint, len, 2)}.`);
      edgeLines.push(line('Edge restraint length', restraint, len, 1));
      const section = numbers.sectionLength;
      if (section !== undefined && section > 0 && restraint > 0) {
        const sections = bagsForVolume(restraint, section);
        steps.push(`Restraint sections = ${show(restraint, len, 2)} ÷ ${show(section, len, 2)} = ${num(restraint / section, 2)}, rounded up to ${num(sections, 0)}.`);
        edgeLines.push(countLine(`Restraint sections (${show(section, len, 2)})`, sections, 'sections'));
      }
      if (restraint > 0) {
        const spacing = toBase(SPIKE_SPACING_FT, 'ft');
        const spikes = bagsForVolume(restraint, spacing) + 1;
        steps.push(`Spikes ≈ ${show(restraint, len, 2)} ÷ ${show(spacing, len, 2)} spacing, rounded up, + 1 = ${num(spikes, 0)}.`);
        edgeLines.push(countLine('Spikes (about 1 per ft)', spikes, 'spikes'));
      }
    }

    return {
      primary: [countLine('Pavers', pavers, 'pavers'), line('Gravel base', base, vol, 2)],
      details: [
        line('Base weight (approx.)', baseWeight, system === 'imperial' ? 'ton' : 't', 2),
        line('Bedding sand', sand, vol, 2),
        line('Sand weight (approx.)', sandWeight, system === 'imperial' ? 'ton' : 't', 2),
        countLine(`Bags of bedding sand (${show(bag, bagUnit, 2)})`, sandBags, 'bags'),
        ...(jointBags !== undefined ? [countLine('Bags of joint sand', jointBags, 'bags')] : []),
        ...edgeLines,
        line('Area', area, sq, 1),
        countLine('Pavers without extra', bagsForVolume(area, each), 'pavers'),
      ],
      steps,
      notes: [
        'Volumes are compacted, in-place figures. Loose stone and sand compact, so suppliers may suggest ordering more. Landscape fabric is not included.',
        ...(perimeter === undefined ? ['Edge restraint is not worked out for triangles, because the perimeter needs all three sides. Measure the open edges and divide by the section length.'] : []),
      ],
    };
  },
};
