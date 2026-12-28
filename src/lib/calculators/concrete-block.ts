/**
 * Concrete Block Calculator: blocks for a mortared concrete block (CMU) wall, or
 * dry-stacked retaining wall blocks, with mortar bags, caps and base gravel.
 *
 *  Block (CMU) wall:
 *   - wall area = length × height − openings
 *   - one block covers its NOMINAL face (actual size + one 3/8 in joint), e.g.
 *     16 × 8 in = 128 sq in = 0.889 sq ft (tpub-cmu-sizes)
 *   - blocks = wall area × (1 + extra %) ÷ face area, rounded up
 *   - mortar bags = blocks ÷ blocks per bag, rounded up; QUIKRETE says one 80 lb
 *     bag of Mortar Mix or Mason Mix lays up to 13 standard 8 × 8 × 16 in blocks
 *     (quikrete-1102)
 *  Retaining wall blocks (no mortar):
 *   - rows = wall height ÷ block height, rounded up
 *   - blocks per row = wall length ÷ block length, rounded up
 *   - blocks = rows × blocks per row × (1 + extra %), rounded up
 *   - caps = wall length ÷ cap length, rounded up (optional)
 *   - base gravel = length × trench width (2 × block depth) × 6 in (unilock-retaining-walls)
 * The 5% extra default is OUR planning figure for cuts and breakage.
 */
import { bagsForVolume, withExtra } from '../formulas/bulk';
import { unitsNeeded } from '../units';
import { toBase } from '../units/catalog';
import { countLine, line, num, show } from './result';
import { MAX_PLAN_LENGTH, areaUnit, extraField, lengthUnit } from './shared';
import type { CalculatorDefinition, CalculatorResult, ResultLine } from './types';

/** QUIKRETE Mortar Mix / Mason Mix: one 80 lb bag lays up to 13 standard 8 × 8 × 16 in blocks. */
export const BLOCKS_PER_80LB_BAG = 13;
/** Unilock: 6 in (15 cm) of 3/4 in open-graded gravel in a trench twice as wide as the block. */
export const RETAINING_BASE_DEPTH = toBase(6, 'in');

const CMU = ['cmu'];
const SRW = ['retaining'];

function sizeField(name: string, label: string, hint: string, imperial: string, metric: string, kind: string[], max = 48): CalculatorDefinition['fields'][number] {
  return {
    kind: 'number',
    name,
    label,
    hint,
    unit: { imperial: 'in', metric: 'cm' },
    defaultValue: { imperial, metric },
    required: true,
    allowZero: false,
    min: toBase(1, 'in'),
    max: toBase(max, 'in'),
    showWhen: { field: 'wallType', values: kind },
  };
}

export const concreteBlockCalculator: CalculatorDefinition = {
  id: 'concrete-block',
  fields: [
    {
      kind: 'choice',
      name: 'wallType',
      label: 'What are you building?',
      defaultValue: 'cmu',
      options: [
        { value: 'cmu', label: 'Block wall (CMU, mortared)' },
        { value: 'retaining', label: 'Retaining wall (dry-stacked blocks)' },
      ],
    },
    {
      kind: 'number',
      name: 'length',
      label: 'Wall length',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '20', metric: '6' },
      required: true,
      allowZero: false,
      max: MAX_PLAN_LENGTH,
    },
    {
      kind: 'number',
      name: 'height',
      label: 'Wall height',
      hint: 'For a retaining wall, include the course that is buried below ground.',
      unit: { imperial: 'ft', metric: 'm' },
      feetAndInches: true,
      defaultValue: { imperial: '4', metric: '1.2' },
      required: true,
      allowZero: false,
      max: toBase(40, 'ft'),
    },
    sizeField('blockLength', 'Block length (nominal)', 'Nominal size = actual block plus one 3/8 in (10 mm) joint. A standard block is 16 in (about 40 cm).', '16', '40', CMU),
    sizeField('blockHeight', 'Block height (nominal)', 'A standard block is 8 in (about 20 cm) high, including the joint.', '8', '20', CMU),
    {
      kind: 'number',
      name: 'openings',
      label: 'Doors and windows to leave out (optional)',
      hint: 'Total area of openings in the wall. Leave empty if there are none.',
      unit: { imperial: 'sqft', metric: 'm2' },
      required: false,
      allowZero: true,
      min: 0,
      max: toBase(10000, 'sqft'),
      showWhen: { field: 'wallType', values: CMU },
    },
    {
      kind: 'number',
      name: 'perBag',
      label: 'Blocks per bag of mortar',
      hint: 'QUIKRETE says one 80 lb (36.2 kg) bag of Mortar Mix lays up to 13 standard blocks. Use the figure on your bag.',
      unit: { imperial: 'count', metric: 'count' },
      defaultValue: { imperial: '13', metric: '13' },
      required: true,
      allowZero: false,
      min: 1,
      max: 200,
      showWhen: { field: 'wallType', values: CMU },
    },
    sizeField('wallBlockLength', 'Block face length', 'The length of the front face, from the label. Blocks vary by brand.', '12', '30', SRW),
    sizeField('wallBlockHeight', 'Block face height', 'The height of one block, from the label.', '4', '10', SRW, 24),
    sizeField('wallBlockDepth', 'Block depth (front to back)', 'Used for the gravel base. The trench is twice as wide as the block is deep.', '12', '30', SRW),
    {
      kind: 'number',
      name: 'capLength',
      label: 'Cap length (optional)',
      hint: 'Length of one cap (coping) block. Leave empty if you are not capping the wall.',
      unit: { imperial: 'in', metric: 'cm' },
      required: false,
      allowZero: false,
      min: toBase(1, 'in'),
      max: toBase(48, 'in'),
      showWhen: { field: 'wallType', values: SRW },
    },
    extraField({
      label: 'Extra for cuts and breakage',
      hint: 'Our planning default is 5%. Use more for walls with many corners, curves or cuts.',
      defaultValue: '5',
    }),
  ],

  compute(input): CalculatorResult {
    const { numbers, choices, system } = input;
    const len = lengthUnit(system);
    const sq = areaUnit(system);
    const small = system === 'imperial' ? 'in' : 'cm';
    const L = numbers.length ?? 0;
    const H = numbers.height ?? 0;
    const extraPct = numbers.waste ?? 0;
    const steps: string[] = [];

    if ((choices.wallType ?? 'cmu') === 'retaining') {
      const bl = numbers.wallBlockLength ?? 0;
      const bh = numbers.wallBlockHeight ?? 0;
      const bd = numbers.wallBlockDepth ?? 0;
      const rows = unitsNeeded(H, bh);
      const perRow = unitsNeeded(L, bl);
      steps.push(`Rows = ${show(H, len)} ÷ ${show(bh, small)} = ${num(H / bh, 2)}, rounded up to ${num(rows, 0)} rows.`);
      steps.push(`Blocks per row = ${show(L, len)} ÷ ${show(bl, small)} = ${num(L / bl, 2)}, rounded up to ${num(perRow, 0)}.`);
      const base = rows * perRow;
      const blocks = Math.ceil(withExtra(base, extraPct) - 1e-9);
      steps.push(
        extraPct > 0
          ? `Blocks = ${num(rows, 0)} × ${num(perRow, 0)} = ${num(base, 0)}, plus ${num(extraPct, 1)}% extra = ${num(base * (1 + extraPct / 100), 2)}, rounded up to ${num(blocks, 0)} blocks.`
          : `Blocks = ${num(rows, 0)} × ${num(perRow, 0)} = ${num(blocks, 0)} blocks.`,
      );
      const gravel = L * 2 * bd * RETAINING_BASE_DEPTH;
      const vol = system === 'imperial' ? 'cuyd' : 'm3';
      steps.push(`Base gravel = ${show(L, len)} long × ${show(2 * bd, small)} wide (2 × block depth) × ${show(RETAINING_BASE_DEPTH, small, 1)} deep = ${show(gravel, vol, 2)}.`);
      const details: ResultLine[] = [];
      const cap = numbers.capLength;
      if (cap !== undefined && cap > 0) {
        const caps = unitsNeeded(L, cap);
        details.push(countLine('Cap blocks', caps, 'caps'));
        steps.push(`Caps = ${show(L, len)} ÷ ${show(cap, small)} = ${num(L / cap, 2)}, rounded up to ${num(caps, 0)} caps.`);
      }
      details.push(
        countLine('Rows (courses)', rows, 'rows'),
        countLine('Blocks per row', perRow, 'blocks'),
        countLine('Blocks without extra', base, 'blocks'),
        line('Face area of the wall', L * H, sq, 1),
      );
      return {
        primary: [countLine('Retaining wall blocks', blocks, 'blocks'), line('Base gravel', gravel, vol, 2)],
        details,
        steps,
        notes: [
          'Unilock’s guide uses 6 in (15 cm) of 3/4 in open-graded gravel in a trench twice as wide as the block, and drainage gravel at least 14 in (35 cm) behind the face of the wall. Drainage gravel and fabric are not included here.',
          'Walls over 36 in (90 cm) high, or walls holding up a slope, a driveway or a building, need the block maker’s design rules and often an engineer.',
        ],
      };
    }

    const bl = numbers.blockLength ?? 0;
    const bh = numbers.blockHeight ?? 0;
    const gross = L * H;
    const openings = Math.min(numbers.openings ?? 0, gross);
    const net = gross - openings;
    steps.push(`Wall area = ${show(L, len)} × ${show(H, len)} = ${show(gross, sq)}.`);
    if (openings > 0) steps.push(`Minus openings: ${show(gross, sq)} − ${show(openings, sq)} = ${show(net, sq)}.`);
    const face = bl * bh;
    steps.push(
      `One block covers ${show(bl, small)} × ${show(bh, small)} = ${show(face, system === 'imperial' ? 'sqin' : 'm2', system === 'imperial' ? 1 : 4)}${system === 'imperial' ? ` = ${show(face, 'sqft', 4)}` : ''} of wall.`,
    );
    const total = withExtra(net, extraPct);
    if (extraPct > 0) steps.push(`Add ${num(extraPct, 1)}% extra: ${show(net, sq)} × ${num(1 + extraPct / 100, 3)} = ${show(total, sq)}.`);
    const blocks = bagsForVolume(total, face);
    steps.push(`Blocks = ${show(total, sq)} ÷ ${show(face, sq, 4)} = ${num(total / face, 2)}, rounded up to ${num(blocks, 0)} blocks.`);
    const perBag = Math.round(numbers.perBag ?? BLOCKS_PER_80LB_BAG);
    const bags = unitsNeeded(blocks, perBag);
    steps.push(`Mortar = ${num(blocks, 0)} blocks ÷ ${num(perBag, 0)} blocks per bag = ${num(blocks / perBag, 2)}, rounded up to ${num(bags, 0)} bags.`);
    const courses = unitsNeeded(H, bh);
    return {
      primary: [countLine('Concrete blocks', blocks, 'blocks'), countLine('Mortar', bags, 'bags')],
      details: [
        line('Wall area to build', net, sq, 1),
        countLine('Blocks without extra', bagsForVolume(net, face), 'blocks'),
        countLine('Courses (rows)', courses, 'rows'),
        {
          label: system === 'imperial' ? 'Blocks per 100 sq ft' : 'Blocks per m²',
          value: system === 'imperial' ? toBase(100, 'sqft') / face : 1 / face,
          unit: 'blocks',
          decimals: system === 'imperial' ? 1 : 2,
        },
      ],
      steps,
      notes: [
        'Mortar yield is QUIKRETE’s “up to” figure for 80 lb bags. Thicker joints, filled cores, waste and hot weather use more, so many builders buy a spare bag.',
        'Grout and rebar for filled cores, bond beams and footings are not included. Structural and load-bearing walls must follow your local building code.',
      ],
    };
  },
};
