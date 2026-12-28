# DIY Measures: calculation library

The TypeScript formulas behind [diymeasures.com](https://diymeasures.com), a free website with 21 calculators that show how much material a home project needs.

**Status: live.** The website has been online since 4 December 2026. This repository holds the calculation code and its tests, copied from the private website repository on 28 December 2026.

![The concrete calculator on diymeasures.com, with measurements on the left and quantities on the right](docs/images/concrete-calculator.png)

## The problem

Anyone who starts a concrete slab, a fence or a paint job has to guess how much to buy. Too little stops the work, and too much costs money. Many calculators give a number without showing how they reached it.

## What the code does

```mermaid
flowchart LR
  A[Text from the form] --> B[Check the input]
  B --> C[Convert to metric]
  C --> D[Formula]
  D --> E[Add waste and round up]
  E --> F[Quantity and each step]
```

- Works in feet and inches or in metres, with one formula for both
- Accepts fractions such as `3 1/2`, and explains wrong input in plain English
- Rounds up to whole bags, boxes or boards
- Shows each step of the calculation
- Records the source and limits of each formula in the [formula register](docs/formula-register.md)

## Example

A patio of 10 × 10 feet, 4 inches thick, with 10% extra:

```
Concrete needed: 1.36 cu yd
Concrete needed: 1.04 m³
80 lb bags: 62 bags
```

The code is in [`examples/concrete-slab.ts`](examples/concrete-slab.ts).

## Run it

You need Node.js 22 or newer.

```bash
npm ci
npm test
npm run example
```

## Where to look

| Folder | Content |
|---|---|
| [`src/lib/formulas`](src/lib/formulas) | Small functions: numbers in, numbers out |
| [`src/lib/units`](src/lib/units) | Exact unit conversions |
| [`src/lib/validation`](src/lib/validation) | Reading and checking what people type |
| [`src/lib/calculators`](src/lib/calculators) | The 21 calculators, plus one small example calculator |
| [`tests/unit`](tests/unit) | 400 tests with worked examples and wrong input |

## Testing

400 of 400 tests in this repository passed on 28 December 2026. The private website repository has more tests, for example for guides and page data, and 543 of 543 passed there on the same day.

## Limits

- The results are estimates. They do not replace local building rules or a professional.
- The formulas mainly follow US products and sources. Metric bag counts are estimates.
- The pages, guides and design of the website are not included here.
- Search traffic to the website is still close to zero.

## Who did what

**Babar Sohail:** the idea, product direction, requirements, content decisions and approval.
**Claude (AI):** wrote the formulas and the tests.

I use this project to practise directing and reviewing AI-assisted development. I do not claim to have written the code by hand.

**Technologies:** TypeScript, Vitest. The website also uses Astro and Tailwind CSS.

[Website](https://diymeasures.com) | [Full case study](https://sohail.digiparat.com/en/diy-measures/) | [Portfolio](https://sohail.digiparat.com/en/)

The code is public for reading. No open-source licence has been chosen.
