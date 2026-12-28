# Formula library

Rules for every formula in this folder:

1. Pure functions only: numbers in, numbers out. No DOM, no rounding for display.
2. Inputs are checked with `assertFiniteNonNegative` (from `../units`) and throw `RangeError` on bad input.
3. Each file states its source at the top. Construction rules of thumb (waste %, bag yields) must cite a source and date.
4. Each function has at least 5 meaningful tests in `tests/unit/` (normal, zero, decimals, large values, invalid input; metric and imperial where relevant).
5. A second, independent pass re-derives the formula from the cited source before a calculator goes live.
