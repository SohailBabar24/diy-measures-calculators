# Formula and source register

Copied from the private DIY Measures repository on 28 December 2026. It lists every formula, its source, worked examples and limits. "Page" is the address on [diymeasures.com](https://diymeasures.com). The checks were done with AI, not by a building professional.

Review status meanings:

- `draft`: Draft: not yet checked against sources.
- `checked-against-sources`: Checked against the sources below, with a hand-calculated example.
- `second-check-passed`: Checked against sources and confirmed by a second independent check.

## Calculators

### Concrete Calculator

- Page: `/calculators/concrete-calculator/`
- Review status: **checked-against-sources** (2026-12-02)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Slab, footing or wall (rectangle) | `Volume = length × width × thickness` | All three measurements in the same unit (feet or metres). Thickness in inches is divided by 12 first. | `geometry` |
| Round column or post hole (cylinder) | `Volume = π × (diameter ÷ 2)² × height` | Diameter and height in the same unit. π ≈ 3.14159. | `geometry` |
| Cubic yards | `Cubic yards = cubic feet ÷ 27` | One cubic yard is 3 ft × 3 ft × 3 ft = 27 cubic feet. One cubic yard = 0.764555 cubic metres. | `nist-hb44-appc` |
| Extra for waste | `Order volume = volume × (1 + extra % ÷ 100)` | The ready-mix industry suggests 4 to 10% extra for waste, uneven ground and spills. The default is 10%. | `nrmca-cip8` |
| Bags of premixed concrete | `Bags = order volume ÷ yield per bag, rounded up` | Yields per bag: 80 lb ≈ 0.60 cu ft, 60 lb ≈ 0.45 cu ft, 40 lb ≈ 0.30 cu ft. Metric bags are scaled from the 80 lb yield (≈ 0.47 litres of concrete per kg of mix). You can also enter the yield printed on your own bag. | `quikrete-1101` |

**Worked examples** (checked automatically against the calculator code)

*A 10 ft × 10 ft patio slab, 4 inches thick* (imperial; expected 1.36 cu yd)

1. Thickness: 4 in ÷ 12 = 0.333 ft.
2. Volume: 10 ft × 10 ft × 0.333 ft = 33.33 cu ft.
3. Add 10% extra: 33.33 × 1.10 = 36.67 cu ft.
4. Cubic yards: 36.67 ÷ 27 = 1.36 cu yd.
5. 80 lb bags: 36.67 ÷ 0.60 = 61.1, rounded up to 62 bags.

*Four round post holes, 25 cm wide and 60 cm deep (metric)* (metric; expected 0.13 m³)

1. Radius: 25 cm ÷ 2 = 12.5 cm = 0.125 m.
2. One hole: 3.1416 × 0.125² × 0.6 = 0.0295 m³.
3. Four holes: 0.0295 × 4 = 0.1178 m³.
4. Add 10% extra: 0.1178 × 1.10 = 0.1296 m³, about 0.13 m³.

**Assumptions**

- The ground or form is level, so the thickness is the same everywhere.
- Every slab, footing or hole in one calculation has the same size.
- Bag yields are the manufacturer’s approximate figures for standard concrete mix.
- The volume ignores reinforcement bar and mesh (they take up very little space).

**Limitations**

- It does not design anything: it does not tell you how thick a slab or how deep a footing must be. Local building codes and the load decide that.
- Stairs, curved edges and tapered footings are not covered. Split them into rectangles, or ask your supplier.
- Metric bag counts are estimates because bag yields differ by brand and country. Check the yield printed on the bag.
- Ready-mix suppliers have their own minimum loads and delivery rules.

### Square Footage Calculator

- Page: `/calculators/square-footage-calculator/`
- Review status: **checked-against-sources** (2026-12-02)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Rectangle or square | `Area = length × width` | Both measurements in the same unit. Feet and inches are combined first (10 ft 6 in = 10.5 ft). | `geometry` |
| Circle | `Area = π × (diameter ÷ 2)²` | π ≈ 3.14159. The diameter is the distance straight across through the centre. | `geometry` |
| Triangle | `Area = base × height ÷ 2` | The height is measured at a right angle to the base, not along a sloping side. | `geometry` |
| Unit conversions | `1 sq ft = 0.09290304 m²; 1 sq yd = 9 sq ft; 1 acre = 43,560 sq ft; 1 ha = 10,000 m²` | Exact definitions from the international foot (0.3048 m). | `nist-hb44-appc` |
| Extra and cost | `Area to buy = area × (1 + extra % ÷ 100); cost = area to buy × price per unit area` | Both are optional. The extra percentage is yours to choose; product instructions often recommend one. | `geometry` |

**Worked examples** (checked automatically against the calculator code)

*A 12 ft × 10 ft bedroom* (imperial; expected 120 sq ft)

1. Area: 12 ft × 10 ft = 120 sq ft.
2. In square metres: 120 × 0.092903 = 11.15 m².
3. In square yards: 120 ÷ 9 = 13.33 sq yd.

*A round patio 4 m across (metric)* (metric; expected 12.57 m²)

1. Radius: 4 m ÷ 2 = 2 m.
2. Area: 3.14159 × 2² = 12.57 m².
3. In square feet: 12.566 × 10.7639 = 135.26 sq ft.

**Assumptions**

- Each shape is flat and measured on the floor or ground plan.
- Rooms with alcoves or an L shape are split into rectangles and added one at a time.
- The price, if entered, is per unit of area in your own currency, with no tax or delivery.

**Limitations**

- Irregular or curved shapes other than circles need to be split into simpler shapes first.
- It gives floor area, not wall area. Use the Paint Calculator for walls when it is available.
- Extra for waste depends on the material and layout; check the product’s instructions.

### Cubic Yard Calculator

- Page: `/calculators/cubic-yard-calculator/`
- Review status: **checked-against-sources** (2026-12-02)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Volume | `Volume = area × depth` | The area comes from length × width, a circle or a triangle. Depth in inches is divided by 12 to get feet (or centimetres by 100 to get metres). | `geometry` |
| Cubic yards | `Cubic yards = cubic feet ÷ 27; 1 cu yd = 0.764555 m³` | A cubic yard is 3 ft × 3 ft × 3 ft = 27 cubic feet. | `nist-hb44-appc` |
| Extra (optional) | `Volume to order = volume × (1 + extra % ÷ 100)` | Default 0%. Add an allowance for spills, uneven ground or settling if your material needs it. | `geometry` |

**Worked examples** (checked automatically against the calculator code)

*A 10 ft × 10 ft area, 6 inches deep* (imperial; expected 1.85 cu yd)

1. Depth: 6 in ÷ 12 = 0.5 ft.
2. Volume: 10 ft × 10 ft × 0.5 ft = 50 cu ft.
3. Cubic yards: 50 ÷ 27 = 1.85 cu yd.

*A round bed 3 m across, 20 cm deep (metric)* (metric; expected 1.41 m³)

1. Area: 3.14159 × 1.5² = 7.069 m².
2. Depth: 20 cm = 0.2 m.
3. Volume: 7.069 × 0.2 = 1.41 m³.

**Assumptions**

- The depth is the same across the whole area.
- The volume is the space to fill. Loose materials can settle or compact, which you can cover with the extra percentage.

**Limitations**

- Sloped or uneven ground: measure the depth in several places and use the average, or split the area.
- It does not convert volume to weight. Use the Gravel & Stone or Soil calculator for tons.

### Gravel & Stone Calculator

- Page: `/calculators/gravel-calculator/`
- Review status: **checked-against-sources** (2026-12-02)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Volume | `Volume = area × depth × (1 + extra % ÷ 100)` | Area from length × width, a circle or a triangle; depth converted to feet or metres. | `geometry` |
| Weight | `Tons = cubic yards × tons per cubic yard (or tonnes = m³ × tonnes per m³)` | Built-in figures: gravel 1/4–2 in 1.42 and sand 1.45 tons per cubic yard (BLM conversion factors), compacted crushed stone base 1.80 tons per cubic yard (low end of WisDOT measurements, 1.80–1.86). You can enter your supplier’s figure instead. | `nm-emnrd-conversion`, `wisdot-weight-volume` |
| Unit conversions | `1 short ton = 2,000 lb = 0.907185 t; 1 ton per cu yd = 1.18655 t per m³` | From the exact pound and yard definitions. | `nist-hb44-appc` |

**Worked examples** (checked automatically against the calculator code)

*A garden path 20 ft × 3 ft, 3 inches of gravel* (imperial; expected 0.87 tons)

1. Area: 20 ft × 3 ft = 60 sq ft.
2. Volume: 60 sq ft × 0.25 ft = 15 cu ft.
3. Add 10%: 15 × 1.10 = 16.5 cu ft = 0.611 cu yd.
4. Weight: 0.611 cu yd × 1.42 tons per cu yd = 0.87 tons.

*A driveway base 6 m × 3 m, 10 cm of compacted crushed stone (metric)* (metric; expected 4.23 t)

1. Volume: 6 m × 3 m × 0.10 m = 1.8 m³.
2. Add 10%: 1.8 × 1.10 = 1.98 m³.
3. Density: 1.80 tons per cu yd × 1.18655 = 2.136 t per m³.
4. Weight: 1.98 m³ × 2.136 = 4.23 t.

**Assumptions**

- The depth is the finished depth across the whole area.
- Built-in weights are published averages; your supplier’s figure is more accurate for their stone.
- The 10% extra is our planning default for compaction and spreading, not a figure from the sources. Change it to suit your job.

**Limitations**

- Wet stone weighs more than dry stone, and quarries grade their products differently.
- It does not decide how deep a driveway or path base must be. Soil, traffic and local practice decide that.
- Delivery minimums and truck loads vary by supplier.

### Soil & Topsoil Calculator

- Page: `/calculators/soil-calculator/`
- Review status: **checked-against-sources** (2026-12-02)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Volume | `Volume = area × depth × (1 + extra % ÷ 100)` | Area from length × width, a circle or a triangle; depth converted to feet or metres. | `geometry` |
| Bags | `Bags = volume ÷ bag size, rounded up` | Bag size as printed on the bag (cubic feet or litres). 1 cu ft = 28.3168 L. | `nist-hb44-appc` |
| Approximate weight | `Tons = cubic yards × 0.8` | 0.8 short tons per cubic yard is a published conversion factor for topsoil. Soil density varies with texture, moisture and compaction (USDA NRCS), so the weight is a rough guide only. | `nm-emnrd-conversion`, `nrcs-bulk-density` |

**Worked examples** (checked automatically against the calculator code)

*A raised bed 8 ft × 4 ft, filled 12 inches deep* (imperial; expected 1.3 cu yd)

1. Volume: 8 ft × 4 ft × 1 ft = 32 cu ft.
2. Add 10% for settling: 32 × 1.10 = 35.2 cu ft.
3. Cubic yards: 35.2 ÷ 27 = 1.30 cu yd.
4. Bags of 1 cu ft: 35.2 ÷ 1 = 35.2, rounded up to 36 bags.

*A raised bed 2.4 m × 1.2 m, 30 cm deep, 40 L bags (metric)* (metric; expected 0.95 m³)

1. Volume: 2.4 m × 1.2 m × 0.3 m = 0.864 m³.
2. Add 10%: 0.864 × 1.10 = 0.95 m³ (950 L).
3. Bags of 40 L: 950.4 ÷ 40 = 23.8, rounded up to 24 bags.

**Assumptions**

- The bed or area has the same depth everywhere.
- The 10% extra for settling is our planning default, not a figure from the sources. Change it to suit your soil.
- The bag size is what is printed on the bag.

**Limitations**

- It does not recommend a soil mix, depth or amendments for particular plants; local extension services can.
- Weights are rough: moist, compacted or clay-rich soil is heavier than the average used here.
- Bulk deliveries are measured by the supplier, who may load slightly more or less than ordered.

### Mulch Calculator

- Page: `/calculators/mulch-calculator/`
- Review status: **checked-against-sources** (2026-12-02)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Volume | `Volume = area × depth × (1 + extra % ÷ 100)` | Area from length × width, a circle or a triangle; depth in inches ÷ 12 = feet (or cm ÷ 100 = metres). One cubic yard = 27 cubic feet. | `geometry`, `msu-p2301` |
| Bags | `Bags = volume ÷ bag size, rounded up` | Bag size as printed on the bag. 1 cu ft = 28.3168 L. | `nist-hb44-appc` |
| Depth guidance | `2 to 4 inches (5 to 10 cm) for most beds` | Extension guidance; some materials such as pine needles and straw are applied deeper. Keep mulch away from stems and trunks. | `umn-mulching`, `msu-p2301` |

**Worked examples** (checked automatically against the calculator code)

*A bed 20 ft × 5 ft, 3 inches deep, 2 cu ft bags* (imperial; expected 13 bags)

1. Area: 20 ft × 5 ft = 100 sq ft.
2. Volume: 100 sq ft × 0.25 ft = 25 cu ft (0.93 cu yd).
3. Bags: 25 ÷ 2 = 12.5, rounded up to 13 bags.

*A bed 6 m × 1.5 m, 7.5 cm deep, 50 L bags (metric)* (metric; expected 14 bags)

1. Area: 6 m × 1.5 m = 9 m².
2. Volume: 9 m² × 0.075 m = 0.675 m³ = 675 L.
3. Bags: 675 ÷ 50 = 13.5, rounded up to 14 bags.

**Assumptions**

- The mulch is spread evenly at the depth you enter.
- The bag size is the volume printed on the bag.

**Limitations**

- It does not choose a mulch or depth for particular plants; extension guides give depths by material.
- Fresh mulch settles and breaks down, so beds usually need topping up over time.

### Paint Calculator

- Page: `/calculators/paint-calculator/`
- Review status: **checked-against-sources** (2026-12-02)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Wall area | `Room: 2 × (length + width) × height; one wall: width × height; ceiling (optional): length × width` | Measurements in feet or metres. | `geometry` |
| Openings | `Area to paint = walls + ceiling − doors × 20 sq ft − windows × 15 sq ft` | A door is counted as 36 × 80 in (20 sq ft, 1.86 m²) and a window as 3 × 5 ft (15 sq ft, 1.39 m²). These sizes are our assumptions. | `geometry` |
| Paint | `Paint = area × coats ÷ (coverage × (1 − surface loss %))` | Coverage is the spread rate per coat from the can or data sheet (theoretical, for smooth non-porous surfaces: e.g. 300–400 sq ft per gallon). Data sheets say it excludes losses from rough or porous surfaces, so we reduce it by 15% (lightly textured) or 25% (rough or porous). Those two percentages are our planning assumptions. | `glidden-94900hd`, `glidden-gps3000` |
| Units | `1 US gallon = 3.785 L; 1 sq ft per gallon = 0.02454 m² per litre` | From the exact gallon (231 cubic inches) and foot definitions. | `nist-hb44-appc` |

**Worked examples** (checked automatically against the calculator code)

*A 12 × 10 ft bedroom, 8 ft walls, 1 door, 1 window, 2 coats* (imperial; expected 1.81 gal)

1. Walls: 2 × (12 + 10) × 8 = 352 sq ft.
2. Openings: 20 + 15 = 35 sq ft, leaving 317 sq ft.
3. Two coats: 317 × 2 = 634 sq ft.
4. Paint: 634 ÷ 350 = 1.81 gallons, so buy 2 gallons.

*One rough wall 4 m × 2.4 m, 2 coats, 8.6 m² per litre (metric)* (metric; expected 2.98 L)

1. Wall: 4 × 2.4 = 9.6 m²; two coats = 19.2 m².
2. Practical coverage: 8.6 × 0.75 = 6.45 m² per litre.
3. Paint: 19.2 ÷ 6.45 = 2.98 L, about 3.0 L.

**Assumptions**

- Door and window sizes are typical sizes we chose (shown above), not measurements of yours.
- The coverage you enter is the spread rate per coat stated for your paint.
- Surface losses of 15% and 25% are our planning assumptions for non-smooth surfaces.

**Limitations**

- Primer, trim, doors and window frames are not included. Work them out separately.
- Dark colours, colour changes and new plaster can need extra coats; follow the paint label.
- Roller, brush and spray losses vary with the painter and the tools.

### Tile Calculator

- Page: `/calculators/tile-calculator/`
- Review status: **checked-against-sources** (2026-12-02)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Area to tile | `Area = length × width (or a circle or triangle)` | Split L-shaped rooms into rectangles and add them. | `geometry` |
| Area one tile covers | `Tile coverage = (tile length + joint) × (tile width + joint)` | Each tile takes up its own size plus half a grout joint on every side, which adds up to one joint width in each direction. | `geometry` |
| Tiles and boxes | `Tiles = area × (1 + extra % ÷ 100) ÷ tile coverage, rounded up; boxes = tiles ÷ tiles per box, rounded up` | The 10% default extra for cuts and breakage is our planning figure, not from a source. Diagonal layouts and small rooms need more. | `geometry` |

**Worked examples** (checked automatically against the calculator code)

*A 12 × 10 ft floor, 12 × 12 in tiles, 1/8 in joints, 10% extra* (imperial; expected 130 tiles)

1. Area: 12 × 10 = 120 sq ft; with 10% extra = 132 sq ft.
2. One tile with joint: 12.125 × 12.125 in = 147.02 sq in = 1.0209 sq ft.
3. Tiles: 132 ÷ 1.0209 = 129.3, rounded up to 130 tiles.

*A 4 × 3 m floor, 30 × 60 cm tiles, 3 mm joints, 10% extra (metric)* (metric; expected 73 tiles)

1. Area: 4 × 3 = 12 m²; with 10% extra = 13.2 m².
2. One tile with joint: 0.303 × 0.603 m = 0.1827 m².
3. Tiles: 13.2 ÷ 0.1827 = 72.2, rounded up to 73 tiles.

**Assumptions**

- Tiles are rectangular and laid in a grid, with the same joint width everywhere.
- Offcuts cannot always be reused, which the extra percentage covers.

**Limitations**

- Patterns such as herringbone or mixed sizes need more extra than a straight layout.
- It does not estimate adhesive, grout or underlayment; use the manufacturers’ coverage charts.
- Buy all tiles from the same batch if you can, because colour can vary between batches.

### Stair Calculator

- Page: `/calculators/stair-calculator/`
- Review status: **checked-against-sources** (2026-12-02)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Number of risers | `Risers = total rise ÷ maximum riser height, rounded up` | Rounding up makes every riser equal and no taller than the maximum you enter. | `geometry` |
| Riser height, treads and run | `Riser = total rise ÷ risers; treads = risers − 1; total run = treads × tread depth` | The upper floor acts as the top step, so there is one fewer tread than risers. | `geometry` |
| Stringer and angle | `Stringer ≈ √(total rise² + total run²); angle = arctan(riser ÷ tread)` | The stringer figure is the sloped length of the flight; the cut stringer board must be longer to allow for its ends and the nosing. | `geometry` |
| Code figures shown | `US IRC: riser ≤ 7¾ in, tread ≥ 10 in. England, private stair: rise ≤ 220 mm, going ≥ 220 mm, pitch ≤ 42°, 2R + G normally 550–700 mm` | Used for the defaults and the warnings only. Your local code decides. | `irc-r311-boise`, `uk-adk-2013` |

**Worked examples** (checked automatically against the calculator code)

*A 9 ft (108 in) floor-to-floor rise, US IRC limits* (imperial; expected 14 risers)

1. Risers: 108 ÷ 7.75 = 13.94, rounded up to 14.
2. Riser height: 108 ÷ 14 = 7.71 in.
3. Treads: 13; total run: 13 × 10 = 130 in (10.83 ft).
4. Stringer: √(108² + 130²) = 169.0 in = 14.08 ft. Angle: arctan(7.71 ÷ 10) = 37.6°.

*A 270 cm rise in England, 250 mm going (metric)* (metric; expected 13 risers)

1. Risers: 2,700 ÷ 220 = 12.27, rounded up to 13.
2. Riser height: 2,700 ÷ 13 = 207.7 mm.
3. Treads: 12; total run: 12 × 250 = 3,000 mm.
4. Angle: arctan(207.7 ÷ 250) = 39.7°; 2R + G = 665 mm (within 550–700).

**Assumptions**

- A straight flight with equal risers and equal treads, and no landing.
- Total rise is measured between finished floor surfaces.

**Limitations**

- It is not a design or engineering tool. Headroom, width, handrails, guards, nosings and landings also have code rules.
- Codes differ by country, state and city, and change over time. Check with your building department before building.
- Winders, spiral stairs and stairs with landings are not covered.

### Roof Pitch Calculator

- Page: `/calculators/roof-pitch-calculator/`
- Review status: **checked-against-sources** (2026-12-02)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Slope ratio | `Slope ratio = rise ÷ run` | Rise and run in the same unit. Run is the level distance, not the length along the roof. | `geometry` |
| Pitch, percentage and angle | `Pitch = 12 × ratio (in 12); slope % = 100 × ratio; angle = arctan(ratio)` | A 6 in 12 pitch means 6 inches of rise for every 12 inches of run: ratio 0.5, 50%, 26.57°. | `geometry` |
| Roof factor | `Roof factor = √(1 + ratio²) = 1 ÷ cos(angle)` | Multiply a level (plan) length or area by this factor to get the length or area along the roof slope. | `geometry` |

**Worked examples** (checked automatically against the calculator code)

*Rise 6 in over a 12 in run* (imperial; expected 6 in 12)

1. Ratio: 6 ÷ 12 = 0.5.
2. Pitch: 0.5 × 12 = 6 in 12; slope 50%.
3. Angle: arctan(0.5) = 26.57°.
4. Roof factor: √(1 + 0.25) = 1.1180.

*Rise 30 cm over a 100 cm run (metric)* (metric; expected 16.7 °)

1. Ratio: 30 ÷ 100 = 0.3 (30%).
2. Angle: arctan(0.3) = 16.70°.
3. Pitch: 0.3 × 12 = 3.6 in 12.
4. Roof factor: √(1 + 0.09) = 1.0440.

**Assumptions**

- The roof plane is flat (not curved) and the run is measured level.

**Limitations**

- It does not say which pitch a roofing product allows; manufacturers set minimum slopes.
- Hips, valleys and dormers need the Roofing Calculator or a roofer’s take-off.

### Roofing & Shingle Calculator

- Page: `/calculators/roofing-calculator/`
- Review status: **checked-against-sources** (2026-12-02)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Roof area from the footprint | `Roof area = footprint area × √(1 + (pitch ÷ 12)²)` | The footprint is the level (plan) area under the roof, including the overhangs. For roofs whose planes all have the same pitch, gable or hip, this gives the sloped roof area. | `geometry` |
| Squares and bundles | `Squares = roof area with waste ÷ 100 sq ft; bundles = roof area with waste ÷ coverage per bundle, rounded up` | A roofing square is 100 sq ft. Most 3-tab and architectural shingles are 3 bundles per square (about 33.3 sq ft per bundle), but some products cover less, so the coverage is editable. | `gaf-bundles`, `iko-bundles`, `jlc-shingles` |
| Waste allowance | `Roof area with waste = roof area × (1 + waste %)` | Default 10%, as in the JLC field guide; GAF and IKO suggest 10–15%. | `jlc-shingles`, `gaf-bundles`, `iko-bundles` |

**Worked examples** (checked automatically against the calculator code)

*A 40 × 30 ft house with overhangs, 6/12 pitch, 10% waste* (imperial; expected 45 bundles)

1. Footprint: 40 × 30 = 1,200 sq ft.
2. Roof factor: √(1 + 0.5²) = 1.1180; roof area 1,200 × 1.1180 = 1,341.6 sq ft.
3. With 10% waste: 1,475.8 sq ft = 14.76 squares.
4. Bundles: 1,475.8 ÷ 33.3 = 44.3, rounded up to 45.

*A 12 × 9 m footprint at a 25° angle, 3.1 m² per bundle (metric)* (metric; expected 43 bundles)

1. Footprint: 12 × 9 = 108 m².
2. Roof factor: 1 ÷ cos 25° = 1.1034; roof area 108 × 1.1034 = 119.2 m².
3. With 10% waste: 131.1 m².
4. Bundles: 131.1 ÷ 3.1 = 42.3, rounded up to 43.

**Assumptions**

- Every roof plane has the same pitch, and the footprint includes the overhangs.
- Waste covers cutting at edges; it does not include separate ridge caps or starter strips.

**Limitations**

- Ridge caps, starter strips, underlayment, flashing and the extra for hips and valleys are not included (JLC adds about one square per 100 linear feet of hips, valleys, ridges and starters).
- Roofs with planes of different pitch, dormers or curved sections need each part worked out separately.
- It is not a roofing design; the shingle maker sets minimum slopes and installation rules.

### Deck Calculator

- Page: `/calculators/deck-calculator/`
- Review status: **checked-against-sources** (2026-12-02)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Rows of deck boards | `Rows = (deck width + gap) ÷ (board width + gap), rounded up` | Each board takes its own width plus one gap; the last row has no gap after it. Boards run along the deck length. | `geometry`, `awc-dca6` |
| Boards to buy | `Boards = rows × deck length × (1 + extra %) ÷ board length, rounded up` | Works out the total length of decking and divides it into the lengths you can buy. The 10% extra is our planning default. | `geometry` |
| Joists and screws | `Joists = deck length ÷ joist spacing, rounded up, + 1; screws = rows × joists × 2` | One joist at each end and one at every spacing between. The AWC DCA 6 guide fastens each board to each joist with two nails or two screws. | `geometry`, `awc-dca6` |

**Worked examples** (checked automatically against the calculator code)

*A 16 × 12 ft deck, 5½ in boards with 1/8 in gaps, 16 ft boards, joists 16 in apart* (imperial; expected 29 boards)

1. Rows: (144 + 0.125) ÷ (5.5 + 0.125) = 25.6, rounded up to 26.
2. Board length: 26 × 16 ft = 416 ft; with 10% extra 457.6 ft.
3. Boards: 457.6 ÷ 16 = 28.6, rounded up to 29 boards.
4. Joists: 192 in ÷ 16 in = 12, + 1 = 13. Screws: 26 × 13 × 2 = 676.

*A 5 × 3.6 m deck, 140 mm boards, 3 mm gaps, 4.8 m boards, joists 40 cm apart (metric)* (metric; expected 30 boards)

1. Rows: (3,600 + 3) ÷ (140 + 3) = 25.2, rounded up to 26.
2. Board length: 26 × 5 m = 130 m; with 10% extra 143 m.
3. Boards: 143 ÷ 4.8 = 29.8, rounded up to 30 boards.
4. Joists: 500 cm ÷ 40 cm = 12.5, rounded up to 13, + 1 = 14.

**Assumptions**

- A rectangular deck with boards running the full length, laid straight (not diagonal).
- Board joins are not optimised; the extra covers offcuts and defects.

**Limitations**

- It does not size joists, beams, posts or footings, and it does not check spans. Use your local code (often based on AWC DCA 6 in the US) or an engineer.
- Some composite or thin decking needs closer joist spacing; follow the decking maker’s instructions.
- Rim joists, blocking, stairs, railings and hardware other than deck screws are not included.

### Fence Calculator

- Page: `/calculators/fence-calculator/`
- Review status: **checked-against-sources** (2026-12-02)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Sections and posts | `Sections = fence length ÷ post spacing, rounded up; posts = sections + 1` | A straight run needs one more post than sections. Fence guides suggest posts about 6 to 8 ft apart. | `geometry`, `millard-fences` |
| Rails and pickets | `Rails = sections × rails per section; pickets = fence length ÷ (picket width + gap), rounded up` | A Lowe’s guide suggests one rail for each 2 ft of post height. | `geometry`, `lowes-fence-tips` |
| Post length | `Post length ≈ fence height × 3 ÷ 2 (about 1/3 of the post buried)` | If one third of the post is in the ground, the part above ground is two thirds of its length. | `millard-fences` |

**Worked examples** (checked automatically against the calculator code)

*A 100 ft privacy fence, 6 ft high, posts 8 ft apart, 5½ in pickets* (imperial; expected 14 posts)

1. Sections: 100 ÷ 8 = 12.5, rounded up to 13. Posts: 13 + 1 = 14.
2. Rails: 13 × 3 = 39.
3. Pickets: 1,200 in ÷ 5.5 in = 218.2, rounded up to 219.
4. Post length: 6 × 3 ÷ 2 = 9 ft, with 3 ft in the ground.

*A 30 m fence, 1.8 m high, posts 2.4 m apart, 140 mm boards (metric)* (metric; expected 14 posts)

1. Sections: 30 ÷ 2.4 = 12.5, rounded up to 13. Posts: 14.
2. Rails: 13 × 3 = 39.
3. Pickets: 30,000 mm ÷ 140 mm = 214.3, rounded up to 215.
4. Post length: 1.8 × 3 ÷ 2 = 2.7 m, with 0.9 m in the ground.

**Assumptions**

- One straight run with posts at equal spacing; pickets run the full length.

**Limitations**

- Corners, gates and changes of direction need extra posts and hardware.
- Post depth also depends on frost depth, soil and wind; local rules may require deeper posts or permits.
- Concrete for posts is not included; use the Concrete Calculator (column) for each post hole.

### Paver Calculator

- Page: `/calculators/paver-calculator/`
- Review status: **checked-against-sources** (2026-12-05)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Number of pavers | `Pavers = area × (1 + extra %) ÷ (paver length × paver width), rounded up` | Pavers are usually laid tight, so no joint is added. The 10% extra is our planning default for cuts. | `geometry` |
| Base and sand | `Base volume = area × base depth; sand volume = area × sand depth` | Unilock’s typical residential patio uses a 6–8 in compacted base and a 1 in sand bed; University of Missouri Extension describes 3–4 in of crushed stone and 1/2 in of sand for brick. | `geometry`, `unilock-patio-base`, `mu-g6930` |
| Base weight | `Base weight ≈ base volume × 1.80 tons per cu yd` | The compacted crushed stone figure used in the Gravel Calculator (low end of WisDOT’s 1.80–1.86). | `wisdot-weight-volume` |
| Paver sand: weight and bags | `Sand weight ≈ sand volume × 1.45 tons per cu yd; bags = sand volume ÷ bag size (0.5 cu ft per 50 lb bag), rounded up` | QUIKRETE recommends 1 to 2 in of paver sand over the compacted base. Sand weighs about 1.45 tons per cubic yard on the New Mexico EMNRD conversion table. | `quikrete-paver-sand`, `nm-emnrd-conversion`, `quikrete-sand-bag` |
| Joint (polymeric) sand | `Bags of joint sand = patio area ÷ coverage per bag, rounded up` | Joint sand is swept into the gaps between pavers. Its coverage depends on the joint width and paver thickness, so it comes from the bag; SEK lists 75 to 100 sq ft per 50 lb bag of PolySweep for standard pavers. | `sek-polysweep` |

**Worked examples** (checked automatically against the calculator code)

*A 12 × 10 ft patio, 8 × 4 in pavers, 6 in base, 1 in sand* (imperial; expected 594 pavers)

1. Area: 120 sq ft; with 10% extra 132 sq ft.
2. One paver: 8 × 4 = 32 sq in = 0.2222 sq ft. Pavers: 132 ÷ 0.2222 = 594.
3. Base: 120 × 0.5 ft = 60 cu ft = 2.22 cu yd, about 4.0 tons.
4. Sand: 120 × 1/12 ft = 10 cu ft = 0.37 cu yd, about 0.54 tons, or 20 bags of 0.5 cu ft.
5. Joint sand at 75 sq ft per bag: 120 ÷ 75 = 1.6, so 2 bags.

*A 4 × 3 m patio, 20 × 10 cm pavers, 15 cm base, 2.5 cm sand (metric)* (metric; expected 660 pavers)

1. Area: 12 m²; with 10% extra 13.2 m².
2. One paver: 0.2 × 0.1 = 0.02 m². Pavers: 13.2 ÷ 0.02 = 660.
3. Base: 12 × 0.15 = 1.8 m³, about 3.84 t.
4. Sand: 12 × 0.025 = 0.3 m³.

**Assumptions**

- Base and sand figures are compacted, in-place volumes.
- Pavers are rectangular and laid without wide joints.

**Limitations**

- The base depth you need depends on soil, frost, drainage and traffic; driveways need more than patios. Follow the paver maker’s guide.
- Edge restraints, geotextile and the extra stone and sand needed because loose material compacts are not included.
- Joint sand use depends on the joint width and paver thickness; the coverage per bag is only as good as the figure you enter.
- Mixed-size patterns: use the average paver area or the coverage per pallet from the supplier.

### Board Foot Calculator

- Page: `/calculators/board-foot-calculator/`
- Review status: **checked-against-sources** (2026-12-02)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Board feet | `Board feet = thickness (in) × width (in) × length (ft) ÷ 12 × pieces` | One board foot is 144 cubic inches: a board 1 in thick, 12 in wide and 12 in long. US lumber is normally measured on its nominal size. | `uwex-board-foot`, `vdof-board-foot` |
| Metric volume | `1 board foot = 144 in³ = 0.0023597 m³` | Exact, because 1 in = 25.4 mm by definition. | `nist-hb44-appc` |

**Worked examples** (checked automatically against the calculator code)

*Ten 2 × 6 boards, 8 ft long (nominal)* (imperial; expected 80 board ft)

1. One board: 2 × 6 × 8 ÷ 12 = 8 board ft.
2. Ten boards: 8 × 10 = 80 board ft (0.1888 m³).

*One 50 × 150 mm timber, 2.4 m long (metric)* (metric; expected 0.018 m³)

1. Volume: 0.05 × 0.15 × 2.4 = 0.018 m³.
2. Board feet: 0.018 ÷ 0.0023597 = 7.63 board ft.

**Assumptions**

- Pieces are rectangular and all the same size.

**Limitations**

- Nominal and actual sizes differ (a 2 × 6 is about 1½ × 5½ in), so the true wood volume is smaller than the nominal board feet.
- Rough hardwood may be measured with other trade rules; ask your supplier how they measure.
- Log scale rules (board feet in a standing tree or log) are different and are not covered.

### Concrete Block Calculator

- Page: `/calculators/concrete-block-calculator/`
- Review status: **checked-against-sources** (2026-12-05)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Wall area | `Wall area = wall length × wall height − openings` | Measure the length and height of the wall in feet (or metres). Subtract doors, windows and other openings. | `geometry` |
| Area one block covers | `Block face = nominal length × nominal height (16 × 8 in = 128 sq in = 0.889 sq ft)` | Block sizes are nominal: the actual block is 3/8 in smaller each way, and the mortar joint fills the gap. So use the nominal size. That is 1.125 blocks per square foot, or 112.5 blocks per 100 sq ft. | `tpub-cmu-sizes` |
| Blocks for a mortared wall | `Blocks = wall area × (1 + extra % ÷ 100) ÷ block face, rounded up` | The 5% default extra for cuts and breakage is our planning figure, not from a source. | `geometry` |
| Mortar bags | `Bags = blocks ÷ blocks per bag, rounded up (QUIKRETE: up to 13 standard blocks per 80 lb bag)` | Uses the yield printed on the QUIKRETE Mortar Mix data sheet. Type in the figure from your own bag if it is different. | `quikrete-1102` |
| Retaining wall blocks | `Rows = wall height ÷ block height, rounded up; blocks = rows × (wall length ÷ block length, rounded up) × (1 + extra %)` | Dry-stacked retaining wall blocks are counted row by row, because each row needs whole blocks. The wall height includes the buried first course. Caps = wall length ÷ cap length, rounded up. | `geometry`, `unilock-retaining-walls` |
| Retaining wall base gravel | `Base gravel = wall length × (2 × block depth) × 6 in` | Unilock’s guide fills a trench twice as wide as the block with 6 in (15 cm) of 3/4 in open-graded gravel before the first course is set. | `unilock-retaining-walls` |

**Worked examples** (checked automatically against the calculator code)

*A 20 ft long, 4 ft high block wall, standard 8 × 8 × 16 in blocks, 5% extra* (imperial; expected 95 blocks)

1. Wall area: 20 × 4 = 80 sq ft; with 5% extra = 84 sq ft.
2. One block: 16 × 8 in = 128 sq in = 0.8889 sq ft.
3. Blocks: 84 ÷ 0.8889 = 94.5, rounded up to 95 blocks.
4. Mortar: 95 ÷ 13 blocks per bag = 7.3, rounded up to 8 bags of 80 lb.

*A 6 m long, 1.2 m high wall, 40 × 20 cm blocks, 5% extra (metric)* (metric; expected 95 blocks)

1. Wall area: 6 × 1.2 = 7.2 m²; with 5% extra = 7.56 m².
2. One block: 0.40 × 0.20 m = 0.08 m² (12.5 blocks per m²).
3. Blocks: 7.56 ÷ 0.08 = 94.5, rounded up to 95 blocks.
4. Mortar: 95 ÷ 13 = 7.3, rounded up to 8 bags.

*A 20 ft retaining wall, 2 ft high, 12 × 4 in blocks 12 in deep, 12 in caps, 5% extra* (imperial; expected 126 blocks)

1. Rows: 24 in ÷ 4 in = 6 rows.
2. Blocks per row: 240 in ÷ 12 in = 20.
3. Blocks: 6 × 20 = 120; with 5% extra = 126 blocks.
4. Caps: 240 in ÷ 12 in = 20 caps.
5. Base gravel: 20 ft × 2 ft × 0.5 ft = 20 cu ft = 0.74 cu yd.

**Assumptions**

- Mortared walls use the nominal block size, which already includes one 3/8 in (about 10 mm) mortar joint.
- Every course has the same block size, and the wall is a simple straight run.
- Retaining wall blocks are dry-stacked with no mortar, and the height you enter includes the buried course.

**Limitations**

- Corners, pilasters, half blocks, lintels and bond beam blocks are not counted separately; count them from your plan.
- Grout and rebar for filled cores, the footing, drainage gravel behind a retaining wall and filter fabric are not included.
- Mortar yield is a manufacturer’s best case; real use depends on joint size and skill.
- Load-bearing walls and retaining walls over about 3 ft (90 cm), or walls that hold up a slope, driveway or building, need the block maker’s design rules, local code and often an engineer.

### Insulation Calculator

- Page: `/calculators/insulation-calculator/`
- Review status: **checked-against-sources** (2026-12-05)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Area to insulate | `Area = length × width (or a circle or triangle)` | For an attic, measure the attic floor. For walls, use the wall area between floor and ceiling. | `geometry` |
| Bags of blown-in insulation | `Bags = area × (1 + extra % ÷ 100) ÷ coverage per bag at your R-value, rounded up` | Every bag of loose-fill insulation has a coverage chart that gives the area one bag covers, and the depth to blow, for each R-value. We use published charts from Owens Corning (fiberglass) and Greenfiber (cellulose) as examples, or the coverage you type in from your own bag. | `oc-atticat-chart`, `greenfiber-sanctuary` |
| Coverage from bags per 1,000 sq ft | `Coverage per bag = 1,000 sq ft ÷ bags per 1,000 sq ft` | Some charts give bags per 1,000 sq ft instead of coverage per bag. Owens Corning’s R-49 row says 25 bags, so one bag covers 1,000 ÷ 25 = 40 sq ft. | `oc-atticat-chart` |
| Batts and rolls | `Packages = area × (1 + extra % ÷ 100) ÷ coverage per package, rounded up` | The package label gives its coverage in square feet. The 5% default extra is our planning figure, not from a source. | `jm-r19-batts` |
| How much R-value to add | `R-value to add = recommended R-value − R-value already there` | ENERGY STAR recommends R-49 to R-60 for an uninsulated attic in climate zones 2 to 8 (R-30 in zone 1). | `energystar-r-values` |

**Worked examples** (checked automatically against the calculator code)

*A 40 × 25 ft attic, blown-in fiberglass to R-49, 5% extra* (imperial; expected 27 bags)

1. Area: 40 × 25 = 1,000 sq ft; with 5% extra = 1,050 sq ft.
2. Owens Corning chart, R-49: 25 bags per 1,000 sq ft, so one bag covers 40 sq ft, blown 17 in thick.
3. Bags: 1,050 ÷ 40 = 26.25, rounded up to 27 bags.

*The same attic with blown-in cellulose to R-38* (imperial; expected 56 bags)

1. Area with 5% extra: 1,050 sq ft.
2. Greenfiber chart, R-38: up to 19.0 sq ft per 25 lb bag, blown 11.2 in thick.
3. Bags: 1,050 ÷ 19.0 = 55.3, rounded up to 56 bags.

*A 12 × 8 m area with batts covering 8.1 m² per package (metric)* (metric; expected 13 packages)

1. Area: 12 × 8 = 96 m²; with 5% extra = 100.8 m².
2. Packages: 100.8 ÷ 8.1 = 12.4, rounded up to 13 packages.

**Assumptions**

- The insulation is blown to an even depth across the whole area, or batts fill the whole area between the framing.
- For blown-in insulation, the coverage for the R-value comes from a manufacturer’s chart, which already includes settling.

**Limitations**

- Coverage charts differ between products, so the bag count from an example chart is an estimate. The chart on your bag decides.
- It does not work out the R-value of insulation that is already there; estimate it and choose the R-value to add.
- Vapour barriers, baffles, air sealing, spray foam and rigid boards are not included.

### Drywall Calculator

- Page: `/calculators/drywall-calculator/`
- Review status: **checked-against-sources** (2026-12-05)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Area to cover | `Area = 2 × (length + width) × wall height + ceiling (length × width) − doors − windows` | For one wall, use width × height. Doors count as 36 × 80 in and windows as 3 × 5 ft, the same assumptions as our Paint Calculator. | `geometry` |
| Sheets | `Sheets = area × (1 + extra % ÷ 100) ÷ sheet area, rounded up` | A 4 × 8 ft sheet is 32 sq ft, 4 × 10 ft is 40 and 4 × 12 ft is 48; a 1200 × 2400 mm sheet is 2.88 m². The 10% default extra for offcuts is our planning figure, not from a source. | `geometry` |
| Joint compound (mud) | `Joint compound ≈ area × 9.4 US gal per 1,000 sq ft (38.3 L per 100 m²)` | USG’s coverage figure for its ready-mixed lightweight compounds on gypsum panels. Buckets = compound ÷ bucket size, rounded up. | `usg-plus3` |
| Joint tape | `Paper tape ≈ area × 370 ft per 1,000 sq ft (121.4 m per 100 m²)` | USG’s estimate for its paper joint tape. | `usg-joint-tape` |

**Worked examples** (checked automatically against the calculator code)

*A 12 × 10 ft room, 8 ft walls, with the ceiling, 1 door, 1 window, 4 × 8 ft sheets, 10% extra* (imperial; expected 16 sheets)

1. Walls: 2 × (12 + 10) × 8 = 352 sq ft; ceiling 12 × 10 = 120 sq ft; total 472 sq ft.
2. Openings: 20 sq ft door + 15 sq ft window = 35 sq ft, so 437 sq ft to cover.
3. With 10% extra: 480.7 sq ft ÷ 32 sq ft per sheet = 15.02, rounded up to 16 sheets.
4. Mud: 437 × 9.4 ÷ 1,000 = 4.11 gal, one 4.5 gal bucket. Tape: 437 × 0.37 = 162 ft.

*A 4 × 3 m room, 2.4 m walls, with the ceiling, 1 door, 1 window, 1200 × 2400 mm sheets, 10% extra (metric)* (metric; expected 17 sheets)

1. Walls: 2 × (4 + 3) × 2.4 = 33.6 m²; ceiling 12 m²; total 45.6 m².
2. Openings: 1.86 m² door + 1.39 m² window = 3.25 m², so 42.35 m² to cover.
3. With 10% extra: 46.58 m² ÷ 2.88 m² per sheet = 16.2, rounded up to 17 sheets.
4. Mud: 42.35 × 0.383 = 16.2 L. Tape: 42.35 × 1.214 = 51 m.

*One 16 × 8 ft wall, no openings, 4 × 12 ft sheets, 10% extra* (imperial; expected 3 sheets)

1. Area: 16 × 8 = 128 sq ft; with 10% extra = 140.8 sq ft.
2. Sheets: 140.8 ÷ 48 = 2.93, rounded up to 3 sheets.

**Assumptions**

- The room is a simple rectangle with flat walls and a flat ceiling of the same height everywhere.
- Every door is about 36 × 80 in and every window about 3 × 5 ft.
- Mud and tape follow USG’s estimates for a standard taped and finished job.

**Limitations**

- It does not plan where each sheet goes; a sheet layout can need more sheets for tall walls, stairwells or many short pieces.
- Screws, corner bead, primer and texture are not included.
- Fire-rated, moisture-resistant and ceiling boards are chosen to meet local code; check what your project needs.

### Grout & Thinset Calculator

- Page: `/calculators/grout-calculator/`
- Review status: **checked-against-sources** (2026-12-05)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Share of the surface that is grout | `Joint share = ((L + j) × (W + j) − L × W) ÷ ((L + j) × (W + j))` | L and W are the tile length and width and j is the joint width, all in the same unit. Each tile with its joint takes up (L + j) × (W + j); the part that is not tile is joint. | `geometry` |
| Grout volume and bags | `Grout volume = area × joint share × tile thickness × (1 + extra %); 25 lb bags = volume ÷ 385 cu in, rounded up` | Joints are filled to about the full tile thickness. Working Custom Building Products’ Polyblend Plus coverage chart back through this formula gives 385 to 402 cu in of joint per 25 lb bag in every row; we use 385 cu in (6.3 L) so the estimate does not fall short. | `geometry`, `custom-polyblend-plus` |
| Thin-set mortar | `Thin-set bags = area × (1 + extra %) ÷ coverage per 50 lb bag for your trowel, rounded up` | Minimum coverage on Custom Building Products’ charts: 90 sq ft with a 1/4 × 1/4 in square notch, 60 sq ft with 1/4 × 3/8 in, and 42 sq ft with 1/2 × 1/2 in. The 10% extra is our planning figure. | `custom-versabond`, `custom-nslt` |

**Worked examples** (checked automatically against the calculator code)

*A 12 × 10 ft floor, 12 × 12 × 3/8 in tiles, 1/8 in joints, 1/4 × 3/8 in trowel, 10% extra* (imperial; expected 1 bags)

1. Joint share: (12.125 × 12.125 − 144) ÷ 147.016 = 2.05%.
2. Grout: 120 sq ft = 17,280 sq in × 2.05% × 0.375 in = 132.9 cu in; with 10% = 146.2 cu in; ÷ 385 = 0.38, so 1 bag of 25 lb (about 9.5 lb used).
3. Thin-set: 132 sq ft ÷ 60 sq ft per bag = 2.2, rounded up to 3 bags of 50 lb.

*A 200 sq ft wall of 4 1/4 × 4 1/4 × 1/4 in tiles, 1/8 in joints, 1/4 × 1/4 in trowel, 10% extra* (imperial; expected 2 bags)

1. Joint share: (4.375 × 4.375 − 18.0625) ÷ 19.1406 = 5.63%.
2. Grout: 28,800 sq in × 5.63% × 0.25 in = 405.6 cu in; with 10% = 446.1 cu in; ÷ 385 = 1.16, rounded up to 2 bags.
3. Thin-set: 220 sq ft ÷ 90 = 2.4, rounded up to 3 bags.

*A 4 × 3 m floor, 30 × 30 cm tiles 10 mm thick, 3 mm joints, 10% extra (metric)* (metric; expected 1 bags)

1. Joint share: (0.303 × 0.303 − 0.09) ÷ 0.091809 = 1.97%.
2. Grout: 12 m² × 1.97% × 0.01 m = 2.36 L; with 10% = 2.60 L; ÷ 6.31 L per bag = 0.41, so 1 bag.
3. Thin-set: 13.2 m² ÷ 5.57 m² per bag = 2.4, rounded up to 3 bags.

**Assumptions**

- Tiles are rectangular, laid in a grid with the same joint width everywhere, and joints are filled to the full tile thickness.
- Grout is a sanded cement grout like the one in the chart; thin-set coverage is the lowest figure for the trowel.

**Limitations**

- Hexagons, mosaics on sheets, uneven natural stone and very wide joints can use noticeably different amounts.
- Premixed and epoxy grouts are sold in pails with their own charts; enter your own thin-set coverage if your mortar differs.
- Back-buttering large tiles and building up uneven floors uses extra thin-set.

### Brick & Mortar Calculator

- Page: `/calculators/brick-calculator/`
- Review status: **checked-against-sources** (2026-12-12)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Wall area | `Wall area = wall length × wall height − openings` | Measure the length and height of the wall. Subtract doors, windows and other openings. | `geometry` |
| Bricks per area (US sizes) | `Bricks per sq ft = bricks per 100 sq ft ÷ 100 (modular 675, standard 655, queen 550, king 455, engineer modular 563, utility 300)` | Counts for one wythe (one brick thick) from Table 4 of the Brick Industry Association’s Technical Note 10. | `bia-tn10` |
| Bricks per area (UK or your own size) | `Bricks per m² = 1 ÷ ((brick length + joint) × (brick height + joint)); UK 215 × 65 mm + 10 mm = 1 ÷ (0.225 × 0.075) = 59.3` | Each brick and its share of the mortar joint takes up the nominal size on the wall face. | `geometry`, `wienerberger-brick-size` |
| Bricks to buy | `Bricks = wall area × wythes × (1 + extra % ÷ 100) × bricks per area, rounded up` | A double-thick (two wythe) wall uses twice the bricks. BIA adds at least 5% for breakage and waste, which is the default. | `geometry`, `bia-tn10` |
| Mortar bags | `Bags = bricks ÷ bricks per bag, rounded up (QUIKRETE: up to 37 standard bricks per 80 lb bag)` | Uses the yield printed on the QUIKRETE Mortar Mix data sheet. Type in the figure from your own bag if it is different. | `quikrete-1102` |
| Mortar volume (US sizes) | `Mortar = bricks without extra ÷ 1000 × cu ft per 1000 brick (3/8 in joints: modular 8.1, standard 14.5, queen 12.2, king 14.2)` | BIA Table 4 mortar quantities, with no waste. BIA adds 15 to 25% to net mortar for waste. | `bia-tn10` |

**Worked examples** (checked automatically against the calculator code)

*A 20 ft long, 3 ft high garden wall, modular brick, one brick thick, 5% extra* (imperial; expected 426 bricks)

1. Wall area: 20 × 3 = 60 sq ft; with 5% extra = 63 sq ft.
2. Modular brick: 675 per 100 sq ft = 6.75 per sq ft.
3. Bricks: 63 × 6.75 = 425.25, rounded up to 426 bricks.
4. Mortar: 426 ÷ 37 bricks per bag = 11.5, rounded up to 12 bags of 80 lb.
5. Mortar volume (BIA): 405 bricks ÷ 1000 × 8.1 cu ft = 3.28 cu ft before waste.

*The same wall two bricks thick (double wythe)* (imperial; expected 851 bricks)

1. Brick face: 60 sq ft × 2 = 120 sq ft; with 5% extra = 126 sq ft.
2. Bricks: 126 × 6.75 = 850.5, rounded up to 851 bricks.
3. Mortar: 851 ÷ 37 = 23 bags.

*A 5 m long, 1 m high wall in UK bricks (215 × 65 mm, 10 mm joints), 5% extra (metric)* (metric; expected 312 bricks)

1. Wall area: 5 × 1 = 5 m²; with 5% extra = 5.25 m².
2. One brick with its joint: 0.225 × 0.075 m = 0.016875 m², so 59.26 bricks per m².
3. Bricks: 5.25 × 59.26 = 311.1, rounded up to 312 bricks.
4. Mortar: 312 ÷ 37 = 8.4, rounded up to 9 bags.

**Assumptions**

- One wythe means a wall one brick thick with the long face showing (stretcher bond), as in a veneer or garden wall.
- US counts come from BIA Table 4; non-modular brick sizes vary within a range, so the counts are close, not exact.
- The UK size and your own size include one mortar joint in each direction.

**Limitations**

- Corners, piers, headers, soldier courses and patterns such as Flemish bond change the count; add them from your plan.
- Wall ties, flashing, lintels, the footing and cavity insulation are not included.
- Mortar bags use a manufacturer’s best-case yield; real use depends on joint size, waste and skill.
- Load-bearing walls, tall freestanding walls and retaining walls need local building code rules and often an engineer.

### Rebar Calculator

- Page: `/calculators/rebar-calculator/`
- Review status: **checked-against-sources** (2026-12-19)

| Formula | Expression | Description | Sources |
|---|---|---|---|
| Grid size | `Grid length = slab length − 2 × edge clearance; grid width = slab width − 2 × edge clearance` | The bars stop short of each edge of the slab by the edge clearance. | `geometry` |
| Bars in one direction | `Bars = ⌈grid width ÷ spacing⌉ + 1 (bars running the length); bars = ⌈grid length ÷ spacing⌉ + 1 (bars running the width)` | Rounding the number of spaces up keeps every gap at or below the spacing; one more bar closes the last space. | `geometry` |
| Bars to buy | `If a run fits in one stock bar: bars = ⌈runs ÷ ⌊stock ÷ run⌋⌉. If not: pieces per run = ⌈(run − lap) ÷ (stock − lap)⌉ and bars = runs × pieces` | Short pieces are cut from full-length bars. Longer runs are joined from several bars that overlap by the lap length. | `geometry` |
| Weight | `Weight = total length × weight per foot (#3 0.376, #4 0.668, #5 1.043, #6 1.502, #7 2.044, #8 2.670 lb/ft); kg/m = lb/ft × 1.48816` | Nominal weights of US reinforcing bars. The total length includes the lap overlaps. | `ncdot-rebar-table` |

**Worked examples** (checked automatically against the calculator code)

*A 20 × 20 ft slab, #4 bars at 12 in both ways, 3 in edge clearance, 20 ft bars* (imperial; expected 42 bars)

1. Grid: 20 ft − 6 in = 19.5 ft each way (234 in).
2. Bars each way: 234 ÷ 12 = 19.5, rounded up to 20 spaces + 1 = 21 bars, each 19.5 ft long.
3. Each 19.5 ft piece is cut from one 20 ft bar: 21 + 21 = 42 bars to buy.
4. Length: 42 × 19.5 = 819 ft. Weight: 819 × 0.668 = 547.1 lb.

*A 30 × 15 ft driveway section, #4 at 12 in, 3 in clearance, 20 ft bars joined with a 24 in lap* (imperial; expected 63 bars)

1. Grid: 29.5 × 14.5 ft.
2. Bars running the length: 14.5 ÷ 1 = 14.5 → 15 spaces + 1 = 16 runs of 29.5 ft. Each needs (29.5 − 2) ÷ (20 − 2) = 1.53 → 2 bars: 32 bars.
3. Bars running the width: 29.5 → 30 spaces + 1 = 31 bars of 14.5 ft, one per 20 ft bar: 31 bars.
4. Total: 63 bars. Length with laps: 16 × 31.5 + 31 × 14.5 = 953.5 ft; weight 953.5 × 0.668 = 636.9 lb.

*A 6 × 6 m slab, #4 (#13) bars at 30 cm, 7.5 cm clearance, 6 m bars (metric)* (metric; expected 42 bars)

1. Grid: 6 m − 15 cm = 5.85 m each way.
2. Bars each way: 585 ÷ 30 = 19.5 → 20 spaces + 1 = 21 bars of 5.85 m.
3. One piece per 6 m bar: 42 bars to buy.
4. Length: 42 × 5.85 = 245.7 m. Weight: 245.7 × 0.994 kg/m = 244.3 kg.

**Assumptions**

- A rectangular slab with one layer (mat) of bars running both ways at the same spacing.
- Bars stop at the edge clearance on every side; pieces shorter than a stock bar are cut from full bars, and offcuts are not reused for other runs.
- Weights are nominal weights for US inch-size bars (#3 to #8).

**Limitations**

- It does not choose the bar size, spacing, edge clearance or lap length. These come from the plans, an engineer or the local building code.
- Two layers of bars, bent bars, dowels, extra bars around openings, footings and walls are not included.
- Chairs or supports and tie wire are not counted; the number of crossings is shown to help estimate ties.

## Sources

| ID | Source | Supports | Accessed | Limitations |
|---|---|---|---|---|
| `nist-hb44-appc` | [NIST Handbook 44 (2026), Appendix C: General Tables of Units of Measurement](https://www.nist.gov/document/2026-nist-handbook-44-appendix-c) | Exact unit definitions used for every conversion: 1 ft = 0.3048 m, 1 in = 2.54 cm, 1 US gallon = 231 cubic inches, 1 lb = 0.45359237 kg, 1 short ton = 2,000 lb, 1 acre = 43,560 sq ft. | 2026-12-02 | US legal definitions. None for our use: these factors are exact. |
| `quikrete-1101` | [QUIKRETE Concrete Mix (No. 1101) product data sheet, revised October 2022](https://www.quikrete.com/PDFs/DATA_SHEET-Concrete%20Mix%201101.pdf) | Bag yields: 40 lb ≈ 0.30 cu ft, 60 lb ≈ 0.45 cu ft, 80 lb ≈ 0.60 cu ft (also 50 lb ≈ 0.375 and 90 lb ≈ 0.675 cu ft). | 2026-12-02 | One brand and product; the sheet says yields are approximate. Other brands and metric bags (20, 25, 30 kg) can differ. We scale metric bag yields from the 80 lb figure, so they are estimates. |
| `cemstone-dispatch-2026` | [Cemstone Dispatch Guidelines 2026 (ready-mixed concrete supplier, Minnesota)](https://cemstone.com/wp-content/uploads/2026/04/DISPATCH_GUIDELINES_2026.pdf) | Part loads: "All Loads less than 6¼ cubic yards and less are subject to Part Load Charge." Also a 3 cubic yard minimum for colour and high-performance mixes. | 2026-12-28 | One supplier in one region. Other plants set their own minimum loads, part-load charges and prices, so we use it only to warn that small truck orders may cost extra. |
| `nrmca-cip8` | [NRMCA Concrete in Practice CIP 8: Discrepancies in Yield (rev. 2016)](https://www.nrmca.org/wp-content/uploads/2021/01/08pr.pdf) | Order allowance: "Include an allowance of 4 to 10 percent over plan dimensions for waste, overexcavation and other contingencies." Ready-mixed concrete is sold by volume of fresh concrete in cubic yards. | 2026-12-02 | Industry guidance for ready-mixed concrete; the right allowance depends on the site and the crew. |
| `nm-emnrd-conversion` | [New Mexico Energy, Minerals and Natural Resources Department: Conversion Factors for Construction Materials and Common Minerals (adapted from BLM H-3890-1)](https://www.emnrd.nm.gov/mmd/wp-content/uploads/sites/5/ConvFctrs.pdf) | Short tons per cubic yard: gravel 1/4"–2" 1.42; sand 1.45; topsoil 0.8; fill dirt 0.8; base course 1.25; limestone 1.3. | 2026-12-02 | Average conversion factors with no moisture or compaction stated and no date on the table. Real loads vary with moisture, grading and how the material is measured; suppliers weigh what they sell. |
| `wisdot-weight-volume` | [Wisconsin DOT research report WHRP 0092-22-05: Weight-Volume Relationships and Conversion Factors for Soils and Aggregates of Wisconsin (December 2023)](https://wisconsindot.gov/documents2/research/0092-22-05-final-report.pdf) | Measured conversion factors for compacted crushed aggregate base: dense graded base 3/4-inch 1.80–1.86 tons per cubic yard; select crushed material 1.77–1.81 tons per cubic yard (Table E2). | 2026-12-02 | Measured on Wisconsin aggregates, compacted in place. Other quarries and loose (uncompacted) stone differ. |
| `nrcs-bulk-density` | [USDA NRCS Soil Quality Indicators: Bulk Density (June 2008)](https://www.nrcs.usda.gov/sites/default/files/2023-01/Soil%20Quality-Indicators-Bulk%20Density.pdf) | Soil bulk density depends on texture and compaction: ideal below 1.60 g/cm³ for sandy, 1.40 for silty and 1.10 for clayey soils; a medium-textured soil with about 50% pore space is about 1.33 g/cm³. Used to explain why soil weight varies. | 2026-12-02 | Dry bulk density of soil in place. Bagged and delivered soil is looser and often moist, so its weight per volume differs. |
| `umn-mulching` | [University of Minnesota Extension: Mulching for soil and garden health (reviewed 2026)](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/mulching-for-soil-and-garden-health) | Apply mulch 2 to 4 inches deep; keep a clear space between mulch and plant stems or tree trunks. | 2026-12-02 | General garden advice for Minnesota; the right depth depends on the mulch and the plants. |
| `msu-p2301` | [Mississippi State University Extension Publication 2301: Mulches for the Landscape](https://extension.msstate.edu/publications/mulches-for-the-landscape) | Application depths by material (e.g. pine or hardwood bark 2–3 in; wood chips 2–4 in; pine needles and straw 6–8 in); one cubic yard equals 27 cubic feet; pull mulch back from trunks. | 2026-12-02 | Written for the southern US; depths are guidance, not rules. |
| `glidden-94900hd` | [PPG Glidden Ultra 94900HD Interior Latex technical data sheet (edition January 2024)](https://buyat.ppg.com/rep_pafpainttools_files/Glidden%20Canada/GLD_94900HD_CAEN.pdf) | Spreading rate per coat: 37 m² (400 ft²) per 3.78 L; coverage figures do not include loss due to surface irregularities and porosity. | 2026-12-02 | One product. Other paints state different rates; always use the figure on your own can. |
| `glidden-gps3000` | [PPG Glidden Speed-Wall GPS-3000 Interior Eggshell technical data sheet (2/2018)](https://buyat.ppg.com/rep_pafpainttools_files/GLIDDEN/GPS-3000.pdf) | Approximately 300–400 sq ft (27.9–37.2 m²) per US gallon on smooth, non-porous surfaces; porous substrates may need more than one coat. | 2026-12-02 | One product line. The range is for smooth, non-porous surfaces only. |
| `irc-r311-boise` | [City of Boise IRC Code Handout #437: Stair Treads & Risers, IRC Section R311.7.5 (02/2022)](https://www.cityofboise.org/media/14405/437-treads-risers_march-2022.pdf) | US International Residential Code R311.7.5: riser height not more than 7¾ in (196 mm); tread depth not less than 10 in (254 mm); risers and treads within a flight may vary by no more than 3/8 in; risers may slope up to 30° from vertical; open risers more than 30 in above the floor below must not pass a 4 in sphere; winder treads at least 10 in deep at the walkline and 6 in at any point; nosings project 3/4 to 1¼ in (radius at most 9/16 in or bevel at most 1/2 in), not required where treads are at least 11 in deep. | 2026-12-21 | A city handout quoting the IRC. States and cities adopt different editions and amendments; check with your building department. |
| `uk-adk-2013` | [UK Government: Approved Document K, Protection from falling, collision and impact (2013 edition, England)](https://assets.publishing.service.gov.uk/media/60d5bdcde90e07716f516cfd/Approved_Document_K.pdf) | Private stairs (Table 1.1): rise 150–220 mm, going 220–300 mm, maximum pitch 42°, 2R + G normally 550–700 mm; minimum headroom 2 m. | 2026-12-02 | England only; Wales, Scotland, Northern Ireland, Canada and Australia have their own rules. |
| `uwex-board-foot` | [University of Wisconsin-Extension: What Is a Board Foot? (Forest and Wildlife Ecology Fact Sheet No. 42, August 1989)](https://forestry.extension.wisc.edu/files/2023/05/fem_042.pdf) | A board foot is a piece 1 in thick, 12 in wide and 12 in long (144 cubic inches). Board feet = thickness (in) × width (in) × length (ft) ÷ 12, normally using nominal sizes; actual sizes give the exact wood volume. | 2026-12-02 | An older fact sheet; the definition itself is standard and unchanged. |
| `vdof-board-foot` | [Virginia Department of Forestry: Glossary, Board Foot](https://dof.virginia.gov/glossary/board-foot) | One board foot is 144 cubic inches: a board 1 in thick, 12 in wide and 12 in long. | 2026-12-02 | A glossary definition only; no worked examples. |
| `gaf-bundles` | [GAF: How Many Bundles of Shingles Are in a Square? (Roof Views blog, 24 August 2026)](https://www.gaf.com/en-us/blog/your-home/how-many-bundles-of-shingles-are-in-a-square---63a47862-f7e1-4e73-abcf-8d09917a8b8d) | A roofing square is 100 sq ft. Standard 3-tab and architectural shingles are 3 bundles per square; some specialty shingles need up to 5. Add about 10–15% for trim and waste. | 2026-12-02 | A manufacturer article; bundle coverage differs by product, so check the wrapper. |
| `iko-bundles` | [IKO North America: How Many Shingles Do I Need for My Roof? (19 July 2023)](https://www.iko.com/na/blog/how-many-shingles-in-a-bundle/) | A square is 100 sq ft; most shingles are 3 bundles per square (about 33.3 sq ft per bundle) but some products cover 20–25 sq ft per bundle. Waste of about 10–15% as a general range. | 2026-12-02 | Product figures are IKO’s; other brands differ. |
| `jlc-shingles` | [Journal of Light Construction: JLC Field Guide, Asphalt Shingles (1 January 2023)](https://www.jlconline.com/how-to/roofing/asphalt-shingles/asphalt-shingles-field-guide/) | 1 square = 100 sq ft of roof; most asphalt shingles are sold 3 bundles per square. Add 10% of roof area for waste, plus extra for hips, valleys, ridges and starter courses. | 2026-12-02 | A trade guide; the hip, valley and starter allowances are not included in our calculator. |
| `awc-dca6` | [American Wood Council: DCA 6, Prescriptive Residential Wood Deck Construction Guide (based on the 2015 IRC; copy hosted by the City of Franklin, TN)](https://www.franklintn.gov/home/showpublisheddocument/32481/637341115570330000) | Decking is 2 in nominal lumber or span-rated decking, attached to each joist with 2 nails or 2 #8 screws, spaced approximately 1/8 in apart, and each board bears on at least 3 joists. Joist span tables are given for 12, 16 and 24 in spacing. | 2026-12-02 | A prescriptive guide for one IRC edition; local codes and decking manufacturers may require different spacing. |
| `millard-fences` | [Millard Lumber: Building Wood Fences (PDF guide)](https://www.millardlumber.com/wp-content/uploads/2015/04/Building-Wood-Fences.pdf) | Set fence posts about 6 to 8 ft apart; bury about 1/3 of the post’s total length; keep the bottom rail at least 2 in above the ground. | 2026-12-02 | A lumber dealer’s guide, undated. Frost depth and local rules can require deeper posts. |
| `lowes-fence-tips` | [Lowe’s: Wood Fence Installation Tips, Installing Posts and Pickets (PDF)](https://www.lowes.com/pdf/1206_Wood_Fence_Installation_Tips_-_Installing_Posts_and_Pickets_V5.pdf) | Use one rail (stringer) for each 2 ft of post height, with the bottom stringer at least 6 in above the ground. | 2026-12-02 | A retailer’s guide, undated; not a code. |
| `unilock-patio-base` | [Unilock: Residential Patio, Typical Base (cross-section drawing)](https://contractor.unilock.com/hardscape-education-documents/paver_patio_typical_base-pdf) | Residential walkway or patio: minimum compacted base 6 in (150 mm) to 8 in (200 mm), with a 1 in (25 mm) sand setting bed. | 2026-12-02 | The drawing says it is for preliminary design only. Soil, climate and traffic change the base needed. |
| `mu-g6930` | [University of Missouri Extension: Building Brick Walks and Patios (G6930)](https://extension.missouri.edu/media/wysiwyg/Extensiondata/Pub/pdf/agguides/hort/g06930.pdf) | For brick paving, a tamped 3 to 4 in layer of crushed stone and a 1/2 in layer of coarse sand; slope a patio about 1 in per 8 ft away from the house. | 2026-12-05 | Written for brick on a light-duty base; concrete paver makers often specify a deeper base. |
| `fanniemae-ansi` | [Fannie Mae: Standardizing Property Measuring Guidelines, Updated Guidance and Frequently Asked Questions (June 2025), with Selling Guide B4-1.3-05](https://singlefamily.fanniemae.com/media/30266/display) | Appraisals for Fannie Mae loans measure gross living area with ANSI Z765-2021: measurements to the nearest inch or tenth of a foot; final square footage to the nearest whole square foot; finished areas need a ceiling height of at least 7 ft (sloped ceilings: at least 50% of the room at 7 ft and no part under 5 ft); stairs count on the floor they descend from; openings to the floor below (such as two-story foyers) are not counted; any space partly or fully below grade is reported separately. | 2026-12-02 | Applies to appraisals for loans Fannie Mae buys. Real estate listings, builders, tax assessors and some states may measure differently. The ANSI standard itself is a paid document and was not read directly. |
| `nist-ps20` | [NIST: Voluntary Product Standard PS 20-20, American Softwood Lumber Standard (January 2020)](https://www.nist.gov/document/doc-ps-20-20-american-softwood-lumber-standard) | Board feet = nominal thickness (in) × nominal width (ft) × length (ft) (section 2.2). Minimum dry dressed sizes (Table 3): nominal 1 in = 3/4 in; 2 = 1-1/2; 4 = 3-1/2; widths 6 = 5-1/2, 8 = 7-1/4, 10 = 9-1/4, 12 = 11-1/4 in. Nominal sizes are not dressed sizes (3.4.4). | 2026-12-03 | US softwood lumber only. Hardwood lumber, imported lumber and metric timber follow other rules. Sizes are minimums for dry lumber; green lumber is slightly larger. |
| `quikrete-setting-posts` | [QUIKRETE: Project Setting Posts (PDF instructions, undated) and Setting Posts in Concrete web page](https://www.quikrete.com/PDFs/Projects/SettingPosts.pdf) | Posthole diameter 3 times the post diameter; hole depth 1/3 of the overall post length plus 6 in for a gravel base (the web page says 1/3 to 1/2 of the above-ground length plus 6 in); 6 in of tamped gravel in the bottom; fill concrete to 3–4 in below the top; structural posts at least 6 in below the frost line; tube forms recommended in loose or sandy soil. | 2026-12-03 | Manufacturer instructions, undated; the PDF and web page word the depth rule differently. Local codes and fence makers may require other depths. |
| `quikrete-1004-60` | [QUIKRETE Fast Setting Concrete Mix (No. 1004-60) data sheet, undated](https://www.quikrete.com/PDFs/DATA_SHEET-Fast%20Setting%20Concrete%20Mix%20%201004-60.pdf) | 60 lb bag yields approximately 0.45 cu ft of concrete; final set in 20 to 40 minutes; wait at least 4 hours before heavy loads; for posts, hole diameter 3 times the post diameter and depth one-half of the above-ground post height. | 2026-12-03 | One product and bag size; other brands and bag sizes differ. |
| `larimer-stairs` | [Larimer County (Colorado) Community Development: Stairways (Residential) handout, undated](https://www.larimer.gov/sites/default/files/stairways-residential0.pdf) | Residential stairs: clear width at least 36 in (handrails may project up to 4.5 in each side); headroom at least 80 in; risers at most 7.75 in; treads at least 10 in; risers and treads may vary at most 3/8 in in a flight; no more than 12 ft of rise without a landing; landings at least as wide as the stair and 36 in deep; handrails 34–38 in above the nosings; guards where the drop is more than 30 in, at least 36 in high. | 2026-12-03 | A county handout that does not name the code edition. Each US state and city adopts its own edition and amendments; check with your building department. |
| `geometry` | Standard geometry (area and volume formulas) | Rectangle area = length × width; circle area = π × (diameter ÷ 2)²; triangle area = base × height ÷ 2; rectangular prism volume = length × width × depth; cylinder volume = π × r² × height; right-angle trigonometry: angle = arctan(rise ÷ run), sloped length = √(rise² + run²). | 2026-12-02 | Real pours and excavations are never perfectly square or level; see each calculator’s limitations. |
| `quikrete-driveways` | [QUIKRETE project instructions: Concrete Driveways and Curbs (PDF, undated)](https://www.quikrete.com/PDFs/Projects/ConcreteDrivewaysAndCurbs.pdf) | Driveway thickness depends on the weight of the vehicles: 4 in (100 mm) is sufficient for passenger cars only; 5 or 6 in (125 to 150 mm) is recommended for trucks and other heavy vehicles. | 2026-12-03 | Manufacturer guidance, not a code. Soil, climate and local rules can call for more. |
| `crc-r506-2025` | [2025 California Residential Code, Section R506: Concrete Floors (on Ground), via gocodebook.com](https://gocodebook.com/library/us/ca/ca-residential-code/chapter-5-floors/section-r506-concrete-floors-on-ground) | R506.1: concrete slab-on-ground floors not less than 3 1/2 in (89 mm) thick. R506.3.2: a 4 in thick base course of clean graded sand, gravel or crushed stone where the slab is below grade (not required on well-drained or sand-gravel soils). | 2026-12-03 | California edition of the International Residential Code, for floors inside buildings. Other states adopt their own editions; check with your building department. |
| `behr-paint-room` | [Behr: How-To Paint a Room in 11 Simple Steps (web page, undated)](https://www.behr.com/consumer/how-to/interior/how-to-paint-a-room) | Most paint projects require two coats for full coverage; darker shades often need two full coats and sometimes a third; painting over a dark wall may need an extra coat or a tinted primer. | 2026-12-03 | Manufacturer advice. The number of coats depends on the colour, the surface and the paint. |
| `dunn-edwards-interior` | [Dunn-Edwards: How to Paint Your Home’s Interior (brochure ESA0302, 10/25)](https://www.dunnedwards.com/wp-content/uploads/2026/03/How-to-Paint-Int-pages-10-9-25.pdf) | Average paint spread rate is 300–350 sq ft per gallon, though it varies by paint. Estimate: wall area minus about 21 sq ft per door and 15 sq ft per window, ÷ 350, × 2 coats. | 2026-12-03 | Manufacturer brochure; use the spread rate printed on your own can. |
| `umd-raised-beds` | [University of Maryland Extension: Filling raised beds (J. Traunfeld, spring 2019)](https://extension.umd.edu/resource/soil-fill-raised-beds/) | Raised beds on hard surfaces: at least 8 in deep for leafy greens, beans and cucumbers, 12–24 in for pepper, tomato and squash. Over compacted or clay soil, add compost and purchased topsoil in a 1:2 or 1:1 ratio. On hard surfaces, compost and soilless mix 1:1, with topsoil up to 20% by volume for beds at least 16 in deep. | 2026-12-03 | Written for Maryland gardens. It notes that topsoil sales are not regulated in Maryland. |
| `ct-caes-topsoil` | [Connecticut Agricultural Experiment Station: Topsoil for the home landscape (23 July 2026)](https://portal.ct.gov/caes/knowledge-base/articles/topsoil-for-the-home-landscape) | Lawns grow best on a minimum of 6 in of well-drained topsoil; woody plants often require more. New soil should total at least 6 in deep, installed at a uniform depth; it is best to mix half of the new soil into the existing soil. | 2026-12-03 | General guidance for Connecticut; soil tests and local conditions decide the details. |
| `okstate-raised-beds` | [Oklahoma State University Extension fact sheet: Raised Bed Gardening (D. Hillock, S. Mitchell)](https://extension.okstate.edu/fact-sheets/raised-bed-gardening) | A 6 in rise above the existing grade greatly improves drainage; beds can be 18 to 24 in tall for gardeners who sit; maximum recommended width about 4 ft (reach about 2 ft from each side); 8 ft is an average length; add about 2 in of compost every spring and fall. | 2026-12-03 | Undated fact sheet for Oklahoma gardens. |
| `quikrete-1102` | [QUIKRETE Mortar Mix (No. 1102) product data sheet, revised November 2020](https://www.quikrete.com/PDFs/DATA_SHEET-Mortar%20Mix%201102.pdf) | Yield: each 80 lb (36.2 kg) bag lays up to 37 standard bricks or 13 standard 8 × 8 × 16 in (200 × 200 × 405 mm) blocks. The QUIKRETE Mason Mix (No. 1136) data sheet gives the same yield. Mortar bed about 1/2 to 3/4 in thick. | 2026-12-05 | One brand; "up to" is a best case. Joint thickness, filled cores and waste change how many bags are used. |
| `tpub-cmu-sizes` | [Builder 3 & 2 training manual: Block Sizes and Shapes (Integrated Publishing, tpub.com)](https://tpub.com/builder2n3/101.htm) | Concrete block sizes are nominal: a unit measuring 7 5/8 × 7 5/8 × 15 5/8 in is called an 8 × 8 × 16 in block; laid with 3/8 in mortar joints it occupies exactly 8 × 8 × 16 in. So one standard block covers 16 × 8 in = 128 sq in of wall face. | 2026-12-05 | US block sizes. Metric blocks (for example 440 × 215 mm faces in the UK) differ, so enter your own size. |
| `unilock-retaining-walls` | [Unilock: Retaining Wall How-To Build (contractor guide PDF)](https://contractor.unilock.com/storage/sites/2/2024/03/How-to-build_Retaining-Walls_LR.pdf) | Trench 8 in deeper than one wall block and twice as wide; 6 in (15 cm) of 3/4 in open-graded gravel (ASTM No. 57) as the base; drainage gravel at least 14 in (35 cm) behind the face of the wall; walls over 36 in (90 cm) need product guidelines and a professional engineer; caps fixed with concrete adhesive. | 2026-12-05 | One manufacturer’s general guide, undated. Follow the instructions for the block you buy. |
| `energystar-r-values` | [ENERGY STAR: Recommended Home Insulation R-Values (based on the 2021 IECC, Table R402.1.3)](https://www.energystar.gov/saveathome/seal_insulate/identify-problems-you-want-fix/diy-checks-inspections/insulation-r-values) | Attic, uninsulated: R30 (zone 1), R49 (zones 2–3), R60 (zones 4–8). Attic with 3–4 in already: R25 (zone 1), R38 (zones 2–3), R49 (zones 4–8). Floors: R13 (zones 1–2), R19 (zones 3–4B), R30 (zones 4C–6), R38 (zones 7–8). | 2026-12-05 | Recommendations for retrofitting existing wood-framed US homes; local codes can require different values. |
| `oc-atticat-chart` | [Owens Corning: PINK Blown-In Insulation with the AttiCat system, coverage chart (Lowe’s product document, © 2019, reorder G246973)](https://pdf.lowes.com/productdocuments/d773c670-9f8b-4658-86a0-b28ebdcd1382/11995738.pdf) | For a 27.5 lb bag, thickness needed and bags per 1,000 sq ft: R-19 7 in, 9 bags; R-22 8 in, 11; R-26 9.5 in, 13; R-30 10.75 in, 15; R-38 13.5 in, 19; R-44 15.5 in, 23; R-49 17 in, 25; R-60 20.5 in, 32. | 2026-12-05 | Retail flyer with rounded bag counts for one product; the chart on the bag is the authority. Minnesota requires extra depth for R-49 and R-60. |
| `greenfiber-sanctuary` | [Greenfiber SANCTUARY cellulose insulation, attic coverage chart (PM-6.3328 Rev E, 01/23)](https://www.greenfiber.com/uploads/documents/SANCTUARY-Attic-Card.pdf) | For a 25 lb bag, maximum sq ft per bag and initial installed thickness: R-19 44.2 sq ft, 5.7 in; R-22 38.0, 6.6 in; R-30 25.9, 8.9 in; R-38 19.0, 11.2 in; R-44 15.7, 12.9 in; R-49 14.1, 14.3 in; R-60 11.6, 17.3 in. Do not exceed the maximum coverage per bag. | 2026-12-05 | One product and blowing machine setting; other cellulose products have different charts. Settled thickness is less than installed thickness. |
| `jm-r19-batts` | [Johns Manville R-19 kraft-faced fiberglass batts, 15 × 93 in (Lowe’s product listing)](https://www.lowes.com/pd/R-19-Wall-Kraft-faced-Fiberglass-Batt-Insulation-87-18-sq-ft-15-in-W-x-93-in-L/3006176) | Example package coverage: one bag of R-19 batts, 15 in wide × 93 in long, covers 87.18 sq ft. | 2026-12-05 | One product listing; package sizes vary by brand, R-value and width. |
| `usg-plus3` | [USG Sheetrock Brand Plus 3 Joint Compound submittal sheet (J498A, rev. 6-22); same figure in Total Lite (J2069, rev. 4-25)](https://www.usg.com/content/dam/USG_Marketing_Communications/united_states/product_promotional_materials/finished_assets/usg-total-lite-joint-compound-submittal-en-j2069.pdf) | Coverage: approximately 9.4 gal per 1,000 sq ft (38.3 L per 100 m²) of gypsum panels. | 2026-12-05 | Ready-mixed lightweight compounds from one maker; other compounds, textures and finish levels use different amounts. |
| `usg-joint-tape` | [USG Product Data: Joint Tapes (MH1178, rev. 5-99)](https://www.usg.com/content/dam/USG_Marketing_Communications/united_states/product_promotional_materials/finished_assets/joint-tapes-industrial-construction-data-MH1178.pdf) | SHEETROCK Brand paper joint tape coverage: approximately 370 ft per 1,000 sq ft (121.4 m per 100 m²) of gypsum panels. | 2026-12-05 | An older (1999) product data sheet; the actual length depends on the sheet layout and the number of corners. |
| `quikrete-paver-sand` | [QUIKRETE Patio Paver Base Sand (No. 1150-49) and Jointing Sand (No. 1150-59) data sheet (© 2018)](https://www.quikrete.com/PDFs/DATA_SHEET-Patio%20Paver%20Sands%201150-49%20-59.pdf) | Spread patio paver sand 1 to 2 in (25 to 50 mm) deep over the compacted base; sold in 50 lb (22.7 kg) bags; joints may need refilling several times in the first two weeks as the sand settles. | 2026-12-05 | One manufacturer; the data sheet gives no yield per bag. |
| `quikrete-sand-bag` | [QUIKRETE 50 lb All-Purpose Sand (Lowe’s product listing)](https://www.lowes.com/pd/QUIKRETE-50-lb-All-Purpose-Sand/3048145) | Bag size: one 50 lb bag of QUIKRETE sand is 0.5 cu ft. | 2026-12-05 | Retail listing for one product; other bags and metric bags differ, so the bag size can be changed. |
| `sek-polysweep` | [SEK Corporation: PolySweep polymeric sand product information (Mutual Materials PDF)](https://www.mutualmaterials.com/wp-content/uploads/2016/03/PolySweepInfo.pdf) | Coverage per 50 lb bag: standard pavers 75–100 sq ft, tumbled pavers 40–75 sq ft, natural or cast stone 25–50 sq ft; coverage varies with the shape, size and depth of the pavers and the joint width. | 2026-12-05 | One product, undated. Wide joints and thick pavers use much more; follow the chart on your bag. |
| `icpi-tech-spec-3` | [Interlocking Concrete Pavement Institute: Tech Spec 3, Edge Restraints for Interlocking Concrete Pavements](https://icpi.org/s/Tech-Spec-3-Edge-Restraints.pdf) | Edge restraints are required along the perimeter of interlocking concrete pavements and where the pavement material changes; vertical walls of buildings can also act as the restraint. Plastic edging spikes go into the aggregate base, never into soil, and the base should extend past the restraint. | 2026-12-25 | Gives no spike spacing for plastic or metal edging; it defers to the manufacturer. |
| `dimex-paver-restraint` | [Dimex: Paver Restraint Installation Guide (Home Depot product PDF)](https://images.thdstatic.com/catalog/pdfImages/9b/9bb84c51-bbe8-498b-a00b-fc4029eb5b1d.pdf) | Recommended distance between spikes is 1 to 1 1/2 ft, depending on the shape of the installation and the soil; spikes up to 3/8 in diameter. | 2026-12-25 | One manufacturer. Other edging systems can use different spacing; follow the instructions for your product. |
| `custom-polyblend-plus` | [Custom Building Products: Polyblend Plus Sanded Grout technical data sheet (TDS-360, published 3/22/2023)](https://www.custombuildingproducts.com/wp-content/uploads/TDS-360-Polyblend-Plus-TDS-English.pdf) | Coverage per 25 lb bag, e.g. 12 × 12 × 3/8 in tile: 348 sq ft at 1/8 in joints, 234 at 3/16, 177 at 1/4, 121 at 3/8, 92 at 1/2; 18 × 18 × 3/8 in: 518, 348, 262, 177, 135; 4 1/4 × 4 1/4 × 1/4 in: 192, 131, 101, 71, 56. Worked back through the joint geometry, every row is 385–402 cu in of joint per bag. | 2026-12-05 | One sanded grout; the chart is for estimating and coverage varies with installation practice. The 385 cu in per bag figure is our calculation from the chart. |
| `custom-versabond` | [Custom Building Products: VersaBond Professional Tile Mortar (TDS-119)](https://www.custombuildingproducts.com/products/setting-materials/polymer-modified-thin-set-mortars/versabond/versabond.aspx) | Coverage per 50 lb bag: 1/4 × 1/4 in square notch 90–100 sq ft; 1/4 × 3/8 in square notch 60–67 sq ft. At least 80% mortar contact in dry areas and 95% in wet areas and exteriors. | 2026-12-05 | Estimates for one mortar; coverage varies with trowel angle, substrate and tile back. An older sell sheet lists 85–95 sq ft for the 1/4 × 1/4 in notch. |
| `custom-nslt` | [Custom Building Products: Natural Stone & Large Tile Premium Mortar](https://www.custombuildingproducts.com/products/natural-stone-large-tile-premium-mortar) | Coverage per 50 lb bag: 1/2 × 1/2 in square notch 42–47 sq ft (with a note that CUSTOM prefers slant, U- or V-notch large-format trowels for thick beds); 3/4 × 9/16 in U-notch 34–38 sq ft at 45°. | 2026-12-05 | One mortar; follow the trowel the tile and mortar makers recommend. |
| `bia-tn10` | [Brick Industry Association Technical Note 10: Dimensioning and Estimating Brick Masonry (February 2009)](https://gobrick.com/media/file/10-dimensioning-and-estimating-brick-masonry.pdf) | Table 4: brick per 100 sq ft of wall and cubic feet of mortar per 1000 brick (3/8 in / 1/2 in joints): modular 4 × 2 2/3 × 8 in nominal 675 (8.1 / 10.3), engineer modular 563 (8.5 / 10.8), utility 4 × 4 × 12 in 300 (12.3 / 15.7), standard 655 (14.5 / 17.8), queen 550 (12.2 / 13.5), king 455 (14.2 / 16.0). At least 5% is added to net brick quantities for breakage and waste; add 15 to 25% to net mortar quantities. | 2026-12-12 | US brick sizes. Non-modular sizes vary within a range, so counts are approximate; check the size of the brick you buy. |
| `wienerberger-brick-size` | [Wienerberger UK: Does brick size matter? (May 2019)](https://www.wienerberger.co.uk/tips-and-advice/brickwork/does-brick-size-matter.html) | UK bricks are made to a standard size of 215 mm long, 102.5 mm wide and 65 mm high, laid with a nominal 10 mm mortar joint. | 2026-12-12 | One manufacturer’s article. Imperial-size and special bricks used in older UK houses differ. |
| `az-ext-importing-topsoil` | [University of Arizona Cooperative Extension, Yavapai County: Importing Topsoil (Backyard Gardener, Jeff Schalau, 21 March 2001)](https://cales.arizona.edu/yavapai/anr/hort/byg/archive/importingtopsoil.html) | Topsoil is the darker surface layer made rich by decomposed organic matter. Cheap “topsoil” may really be fill, which is often subsoil with little or no organic matter, and free fill can carry debris or weed seeds. When adding soil for plants, spread at least 4 inches and mix it into the soil below. | 2026-12-15 | Extension newspaper column for Arizona gardeners; general advice, no volumes or weights. |
| `cmha-cinder-block` | [Concrete Masonry & Hardscapes Association: What is the difference between a “cinder block” and a “concrete block”? (CMU-FAQ-014-14, revised 2014)](https://www.cmha.org/resource/cmu-faq-014/) | Cinder blocks and concrete blocks are essentially the same product, made from water, cement and aggregate. Cinders were once used as a lightweight aggregate, but they are only one of several aggregates, so a block’s weight or age does not show whether it contains cinders. | 2026-12-13 | Industry association FAQ about US concrete masonry units. |
| `sakrete-pea-gravel` | [Sakrete Pea Gravel product page (Sika Canada)](https://can.sika.com/en/do-it-yourself/sakrete-products/asphalt-repair-landscapingproducts/sands-gravels/sakrete-pea-gravel.html) | Pea gravel: round natural stone, 10 mm (3/8 in). A 30 kg (66 lb) bag yields about 0.67 cu ft (0.021 m³) uncompacted. | 2026-12-13 | One brand and bag size; other bags and bulk loads differ. |
| `homedepot-landscape-rocks` | [The Home Depot: Decorative Stones: Types of Landscaping Rocks (buying guide)](https://www.homedepot.com/c/ab/decorative-stones:-types-of-landscaping-rocks/9ba683603be9fa5395fab909779a2ea) | River rock sizes range from 3/8 in to 2 1/2 in. Pea gravel is a smaller size of river rock. | 2026-12-13 | Retailer buying guide; sizes vary by supplier. |
| `ncdot-rebar-table` | [North Carolina Department of Transportation, Structure Design Manual, Figure 10-1: Areas, weights and spacing of bars](https://connect.ncdot.gov/resources/Structures/Structure%20Design%20Manual/FIG10-01.pdf) | Nominal diameter and weight of US reinforcing bars: #3 0.375 in, 0.376 lb/ft; #4 0.500 in, 0.668 lb/ft; #5 0.625 in, 1.043 lb/ft; #6 0.750 in, 1.502 lb/ft; #7 0.875 in, 2.044 lb/ft; #8 1.000 in, 2.670 lb/ft. | 2026-12-19 | Nominal values for US inch-size bars. Bar size, spacing, cover and lap length for a slab come from the plans or local code. |
