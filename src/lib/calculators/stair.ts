/**
 * Stair Calculator: number of risers, riser height, treads, total run, stringer
 * length and angle for a straight flight.
 *  - risers = total rise ÷ maximum riser height, rounded UP (so no riser is too tall)
 *  - riser height = total rise ÷ risers (all equal)
 *  - treads = risers − 1 (the top floor is the last step)
 *  - total run = treads × tread depth; stringer ≈ √(rise² + run²); angle = arctan(riser ÷ tread)
 * Code figures (shown, never enforced as universal):
 *  - US IRC R311.7.5: riser ≤ 7¾ in, tread ≥ 10 in (irc-r311-boise)
 *  - England Approved Document K 2013, private stair: rise 150–220 mm, going 220–300 mm,
 *    pitch ≤ 42°, 2R + G normally 550–700 mm (uk-adk-2013)
 */
import { toBase } from '../units/catalog';
import { countLine, line, num, show } from './result';
import type { CalculatorDefinition, CalculatorResult } from './types';

export function riserCount(totalRise: number, maxRiser: number): number {
  return Math.max(1, Math.ceil(totalRise / maxRiser - 1e-9));
}

export const stairCalculator: CalculatorDefinition = {
  id: 'stair',
  fields: [
    {
      kind: 'number',
      name: 'totalRise',
      label: 'Total rise (floor to floor)',
      hint: 'From the top of the lower floor to the top of the upper floor, finished surfaces.',
      unit: { imperial: 'ft', metric: 'cm' },
      feetAndInches: true,
      defaultValue: { imperial: '9', metric: '270' },
      required: true,
      allowZero: false,
      max: toBase(20, 'ft'),
    },
    {
      kind: 'number',
      name: 'maxRiser',
      label: 'Maximum riser height allowed',
      hint: 'Your local code decides this. US IRC: 7¾ in. England (private stairs): 220 mm.',
      unit: { imperial: 'in', metric: 'mm' },
      defaultValue: { imperial: '7.75', metric: '220' },
      required: true,
      allowZero: false,
      min: toBase(4, 'in'),
      max: toBase(12, 'in'),
    },
    {
      kind: 'number',
      name: 'tread',
      label: 'Tread depth (going)',
      hint: 'Measured from the front of one step to the front of the next, without the nosing. US IRC minimum: 10 in.',
      unit: { imperial: 'in', metric: 'mm' },
      defaultValue: { imperial: '10', metric: '250' },
      required: true,
      allowZero: false,
      min: toBase(4, 'in'),
      max: toBase(24, 'in'),
    },
  ],

  compute({ numbers, system }): CalculatorResult {
    const rise = numbers.totalRise ?? 0;
    const maxRiser = numbers.maxRiser ?? toBase(7.75, 'in');
    const tread = numbers.tread ?? toBase(10, 'in');
    const small = system === 'imperial' ? 'in' : 'mm';
    const big = system === 'imperial' ? 'ft' : 'm';
    const steps: string[] = [];

    const n = riserCount(rise, maxRiser);
    steps.push(`Risers = total rise ÷ maximum riser = ${show(rise, small, 2)} ÷ ${show(maxRiser, small, 2)} = ${num(rise / maxRiser, 2)}, rounded up to ${n}.`);
    const riser = rise / n;
    steps.push(`Riser height = ${show(rise, small, 2)} ÷ ${n} = ${show(riser, small, 2)}.`);
    const treads = n - 1;
    const run = treads * tread;
    steps.push(`Treads = risers − 1 = ${treads}. Total run = ${treads} × ${show(tread, small, 2)} = ${show(run, small, 1)} (${show(run, big, 2)}).`);
    const stringer = Math.hypot(rise, run);
    steps.push(`Stringer length ≈ √(rise² + run²) = √(${show(rise, small, 1)}² + ${show(run, small, 1)}²) = ${show(stringer, big, 2)}.`);
    const angle = (Math.atan(riser / tread) * 180) / Math.PI;
    steps.push(`Angle = arctan(riser ÷ tread) = arctan(${show(riser, small, 2)} ÷ ${show(tread, small, 2)}) = ${num(angle, 1)}°.`);
    const twoRPlusG = 2 * riser + tread;

    const notes: string[] = [];
    if (system === 'imperial') {
      if (riser > toBase(7.75, 'in') + 1e-9) notes.push('The riser is taller than 7¾ in, the US IRC maximum for homes.');
      if (tread < toBase(10, 'in') - 1e-9) notes.push('The tread is shallower than 10 in, the US IRC minimum for homes.');
    } else {
      if (angle > 42 + 1e-9) notes.push('The pitch is steeper than 42°, the maximum for a private stair in England (Approved Document K).');
      const g = twoRPlusG / toBase(1, 'mm');
      if (g < 550 || g > 700) notes.push(`2 × rise + going is ${num(g, 0)} mm; Approved Document K says it is normally between 550 and 700 mm.`);
    }
    notes.push('Building codes differ by country, state and city. Check yours before you build.');

    return {
      primary: [countLine('Risers (steps)', n, 'risers'), line('Each riser', riser, small, system === 'imperial' ? 2 : 1)],
      details: [
        countLine('Treads', treads, 'treads'),
        line('Total run', run, big, 2),
        line('Stringer length (approx.)', stringer, big, 2),
        { label: 'Stair angle', value: angle, unit: '°', decimals: 1 },
        line('2 × rise + going', twoRPlusG, small, system === 'imperial' ? 2 : 0),
      ],
      steps,
      notes,
    };
  },
};
