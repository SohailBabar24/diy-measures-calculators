/**
 * Fence Calculator: posts, rails and pickets for a straight wood fence line.
 *  - sections = fence length ÷ post spacing, rounded up; posts = sections + 1
 *  - rails = sections × rails per section
 *  - pickets = fence length ÷ (picket width + gap), rounded up
 *  - suggested post length if about 1/3 is buried = height × 3/2
 * Sources: geometry; millard-fences (posts about 6–8 ft apart, about 1/3 of
 * the post in the ground); lowes-fence-tips (one rail per 2 ft of post height).
 */
import { bagsForVolume } from '../formulas/bulk';
import { toBase } from '../units/catalog';
import { countLine, line, num, show } from './result';
import type { CalculatorDefinition, CalculatorResult } from './types';

export function fenceSections(length: number, spacing: number): number {
  return Math.max(1, Math.ceil(length / spacing - 1e-9));
}

export const fenceCalculator: CalculatorDefinition = {
  id: 'fence',
  fields: [
    {
      kind: 'number',
      name: 'length',
      label: 'Fence length',
      hint: 'The total length of the fence line. Work out each straight run separately if it has corners.',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '100', metric: '30' },
      required: true,
      allowZero: false,
      max: toBase(5000, 'ft'),
    },
    {
      kind: 'number',
      name: 'height',
      label: 'Fence height (above ground)',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '6', metric: '1.8' },
      required: true,
      allowZero: false,
      min: toBase(1, 'ft'),
      max: toBase(10, 'ft'),
    },
    {
      kind: 'number',
      name: 'spacing',
      label: 'Post spacing (centre to centre)',
      hint: 'Wood fence guides commonly suggest about 6 to 8 ft (1.8 to 2.4 m). Match the length of your rails or panels.',
      unit: { imperial: 'ft', metric: 'm' },
      defaultValue: { imperial: '8', metric: '2.4' },
      required: true,
      allowZero: false,
      min: toBase(2, 'ft'),
      max: toBase(12, 'ft'),
    },
    {
      kind: 'number',
      name: 'rails',
      label: 'Rails per section',
      hint: 'A Lowe’s guide suggests one rail for every 2 ft of post height: usually 2 for a 4 ft fence and 3 for a 6 ft fence.',
      unit: { imperial: 'count', metric: 'count' },
      defaultValue: { imperial: '3', metric: '3' },
      required: true,
      allowZero: false,
      min: 1,
      max: 6,
    },
    {
      kind: 'number',
      name: 'picketWidth',
      label: 'Picket width (actual)',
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
      label: 'Gap between pickets',
      hint: 'Enter 0 for a privacy fence with boards side by side.',
      unit: { imperial: 'in', metric: 'mm' },
      defaultValue: { imperial: '0', metric: '0' },
      required: true,
      min: 0,
      max: toBase(6, 'in'),
    },
  ],

  compute({ numbers, system }): CalculatorResult {
    const len = system === 'imperial' ? 'ft' : 'm';
    const small = system === 'imperial' ? 'in' : 'mm';
    const steps: string[] = [];
    const L = numbers.length ?? 0;
    const H = numbers.height ?? 0;
    const spacing = numbers.spacing ?? toBase(8, 'ft');
    const railsPer = Math.round(numbers.rails ?? 3);
    const pw = numbers.picketWidth ?? toBase(5.5, 'in');
    const gap = numbers.gap ?? 0;

    const sections = fenceSections(L, spacing);
    steps.push(`Sections = ${show(L, len)} ÷ ${show(spacing, len)} = ${num(L / spacing, 2)}, rounded up to ${sections}.`);
    const posts = sections + 1;
    steps.push(`Posts = sections + 1 = ${posts} (one at each end).`);
    const rails = sections * railsPer;
    steps.push(`Rails = ${sections} sections × ${railsPer} = ${rails}, each about ${show(spacing, len)} long.`);
    const pickets = bagsForVolume(L, pw + gap);
    steps.push(`Pickets = ${show(L, small, 0)} ÷ (${show(pw, small, 2)} + ${show(gap, small, 2)}) = ${num(L / (pw + gap), 2)}, rounded up to ${pickets}.`);
    const postLength = (H * 3) / 2;
    steps.push(`Post length if about 1/3 is buried: ${show(H, len)} × 3 ÷ 2 = ${show(postLength, len)} (${show(postLength - H, len)} in the ground).`);

    return {
      primary: [countLine('Posts', posts, 'posts'), countLine('Pickets', pickets, 'pickets')],
      details: [
        countLine('Rails', rails, 'rails'),
        countLine('Sections', sections, 'sections'),
        line('Post length (about 1/3 buried)', postLength, len, 2),
      ],
      steps,
      notes: [
        'Add posts for corners, gates and changes of direction. Post depth also depends on your frost line, soil and wind; check local rules and any property-line or permit requirements.',
      ],
    };
  },
};
