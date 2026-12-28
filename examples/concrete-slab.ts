/** How many 80 lb bags does a 10 ft x 10 ft patio, 4 in thick, need? Run: npm run example */
import { concreteCalculator } from '../src/lib/calculators/concrete';
import { validateForm } from '../src/lib/calculators/validate';

const form = validateForm(
  concreteCalculator,
  { shape: 'slab', length: '10', width: '10', thickness: '4', quantity: '1', waste: '10' },
  'imperial',
);
if (!form.valid) throw new Error(JSON.stringify(form.errors));

const result = concreteCalculator.compute(form.input);
for (const l of [...result.primary, ...result.details]) {
  console.log(`${l.label}: ${l.value.toFixed(l.decimals)} ${l.unit}`);
}
console.log('\nWorking:');
for (const step of result.steps) console.log(`- ${step}`);
