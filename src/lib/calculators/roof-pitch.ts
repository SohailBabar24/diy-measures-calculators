/**
 * Roof Pitch Calculator: converts between rise and run, pitch (inches of rise
 * per 12 inches of run), angle in degrees and slope percentage, and gives the
 * factor that turns a ground (plan) measurement into a measurement along the roof.
 * Source: trigonometry (geometry).
 *  - slope ratio r = rise ÷ run
 *  - pitch = 12 × r (in 12); percentage = 100 × r; angle = arctan(r)
 *  - roof (slope) factor = √(1 + r²) = 1 ÷ cos(angle)
 */
import { formatTrimmed } from '../format';
import { show } from './result';
import { smallUnit } from './shared';
import type { CalculatorDefinition, CalculatorResult, ResultLine } from './types';

export function slopeFromAngle(degrees: number): number {
  return Math.tan((degrees * Math.PI) / 180);
}
export function angleFromSlope(ratio: number): number {
  return (Math.atan(ratio) * 180) / Math.PI;
}
export function roofFactor(ratio: number): number {
  return Math.sqrt(1 + ratio * ratio);
}

const t = (v: number, d = 2) => formatTrimmed(v, d);

export const roofPitchCalculator: CalculatorDefinition = {
  id: 'roof-pitch',
  fields: [
    {
      kind: 'choice',
      name: 'method',
      label: 'What do you know?',
      defaultValue: 'riseRun',
      options: [
        { value: 'riseRun', label: 'Rise and run' },
        { value: 'pitch', label: 'Pitch (inches of rise per 12 in of run)' },
        { value: 'angle', label: 'Angle in degrees' },
        { value: 'percent', label: 'Slope as a percentage' },
      ],
    },
    {
      kind: 'number',
      name: 'rise',
      label: 'Rise',
      hint: 'How far the roof goes up over the run.',
      unit: { imperial: 'in', metric: 'cm' },
      defaultValue: { imperial: '6', metric: '50' },
      required: true,
      allowZero: false,
      max: 30.48,
      showWhen: { field: 'method', values: ['riseRun'] },
    },
    {
      kind: 'number',
      name: 'run',
      label: 'Run',
      hint: 'The level distance under that rise, e.g. 12 in or 100 cm.',
      unit: { imperial: 'in', metric: 'cm' },
      defaultValue: { imperial: '12', metric: '100' },
      required: true,
      allowZero: false,
      max: 30.48,
      showWhen: { field: 'method', values: ['riseRun'] },
    },
    {
      kind: 'number',
      name: 'pitch',
      label: 'Pitch',
      unit: { imperial: 'per12', metric: 'per12' },
      defaultValue: { imperial: '6', metric: '6' },
      required: true,
      allowZero: false,
      max: 48,
      showWhen: { field: 'method', values: ['pitch'] },
    },
    {
      kind: 'number',
      name: 'angle',
      label: 'Angle',
      unit: { imperial: 'deg', metric: 'deg' },
      defaultValue: { imperial: '30', metric: '30' },
      required: true,
      allowZero: false,
      max: 80,
      showWhen: { field: 'method', values: ['angle'] },
    },
    {
      kind: 'number',
      name: 'percent',
      label: 'Slope',
      unit: { imperial: 'pct', metric: 'pct' },
      defaultValue: { imperial: '50', metric: '50' },
      required: true,
      allowZero: false,
      max: 400,
      showWhen: { field: 'method', values: ['percent'] },
    },
  ],

  compute({ numbers, choices, system }): CalculatorResult {
    const method = choices.method ?? 'riseRun';
    const steps: string[] = [];
    let ratio: number;
    if (method === 'pitch') {
      const p = numbers.pitch ?? 0;
      ratio = p / 12;
      steps.push(`Slope ratio = pitch ÷ 12 = ${t(p)} ÷ 12 = ${t(ratio, 4)}.`);
    } else if (method === 'angle') {
      const a = numbers.angle ?? 0;
      ratio = slopeFromAngle(a);
      steps.push(`Slope ratio = tan(angle) = tan(${t(a)}°) = ${t(ratio, 4)}.`);
    } else if (method === 'percent') {
      const pct = numbers.percent ?? 0;
      ratio = pct / 100;
      steps.push(`Slope ratio = percentage ÷ 100 = ${t(pct)} ÷ 100 = ${t(ratio, 4)}.`);
    } else {
      const rise = numbers.rise ?? 0;
      const run = numbers.run ?? 1;
      ratio = rise / run;
      const u = smallUnit(system);
      steps.push(`Slope ratio = rise ÷ run = ${show(rise, u)} ÷ ${show(run, u)} = ${t(ratio, 4)}.`);
    }

    const pitch = ratio * 12;
    const angle = angleFromSlope(ratio);
    const pct = ratio * 100;
    const factor = roofFactor(ratio);
    if (method !== 'pitch') steps.push(`Pitch = slope ratio × 12 = ${t(ratio, 4)} × 12 = ${t(pitch)} in 12.`);
    if (method !== 'angle') steps.push(`Angle = arctan(slope ratio) = arctan(${t(ratio, 4)}) = ${t(angle)}°.`);
    if (method !== 'percent') steps.push(`Percentage = slope ratio × 100 = ${t(pct)}%.`);
    steps.push(`Roof factor = √(1 + slope ratio²) = √(1 + ${t(ratio, 4)}²) = ${t(factor, 4)}.`);

    const pitchLine: ResultLine = { label: 'Roof pitch', value: pitch, unit: 'in 12', decimals: 2 };
    const angleLine: ResultLine = { label: 'Angle', value: angle, unit: '°', decimals: 2 };
    const details: ResultLine[] = [
      { label: 'Slope', value: pct, unit: '%', decimals: 1 },
      system === 'imperial' ? angleLine : pitchLine,
      { label: 'Roof factor (roof length ÷ level length)', value: factor, unit: '×', decimals: 4 },
      { label: 'Ratio (rise : run)', value: ratio, unit: ': 1', decimals: 3 },
    ];

    return {
      primary: system === 'imperial' ? [pitchLine] : [angleLine],
      details,
      steps,
      notes:
        pitch < 2
          ? ['Pitches below 2 in 12 are low-slope roofs. Many shingle products are not approved for them; check the manufacturer’s instructions.']
          : [],
    };
  },
};
