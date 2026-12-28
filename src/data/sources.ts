/**
 * Source register: every formula, constant and rule of thumb used by a
 * calculator must point to an entry here. Pages show the entries they use,
 * and the methodology page lists them all.
 *
 * Rules: only sources someone actually opened and read; record what the source
 * supports, the date it was accessed and its limits. Never invent a citation.
 */
export interface Source {
  id: string;
  /** Publisher and document name. */
  name: string;
  /** Omitted only for general mathematics that needs no citation. */
  url?: string;
  /** What this source supports in our calculators. */
  supports: string;
  /** ISO date the source was read. */
  accessed: string;
  limitations: string;
}

export const SOURCES = {
  'nist-hb44-appc': {
    id: 'nist-hb44-appc',
    name: 'NIST Handbook 44 (2026), Appendix C: General Tables of Units of Measurement',
    url: 'https://www.nist.gov/document/2026-nist-handbook-44-appendix-c',
    supports:
      'Exact unit definitions used for every conversion: 1 ft = 0.3048 m, 1 in = 2.54 cm, 1 US gallon = 231 cubic inches, 1 lb = 0.45359237 kg, 1 short ton = 2,000 lb, 1 acre = 43,560 sq ft.',
    accessed: '2026-12-02',
    limitations: 'US legal definitions. None for our use: these factors are exact.',
  },
  'quikrete-1101': {
    id: 'quikrete-1101',
    name: 'QUIKRETE Concrete Mix (No. 1101) product data sheet, revised October 2022',
    url: 'https://www.quikrete.com/PDFs/DATA_SHEET-Concrete%20Mix%201101.pdf',
    supports:
      'Bag yields: 40 lb ≈ 0.30 cu ft, 60 lb ≈ 0.45 cu ft, 80 lb ≈ 0.60 cu ft (also 50 lb ≈ 0.375 and 90 lb ≈ 0.675 cu ft).',
    accessed: '2026-12-02',
    limitations:
      'One brand and product; the sheet says yields are approximate. Other brands and metric bags (20, 25, 30 kg) can differ. We scale metric bag yields from the 80 lb figure, so they are estimates.',
  },
  'cemstone-dispatch-2026': {
    id: 'cemstone-dispatch-2026',
    name: 'Cemstone Dispatch Guidelines 2026 (ready-mixed concrete supplier, Minnesota)',
    url: 'https://cemstone.com/wp-content/uploads/2026/04/DISPATCH_GUIDELINES_2026.pdf',
    supports:
      'Part loads: "All Loads less than 6¼ cubic yards and less are subject to Part Load Charge." Also a 3 cubic yard minimum for colour and high-performance mixes.',
    accessed: '2026-12-28',
    limitations:
      'One supplier in one region. Other plants set their own minimum loads, part-load charges and prices, so we use it only to warn that small truck orders may cost extra.',
  },
  'nrmca-cip8': {
    id: 'nrmca-cip8',
    name: 'NRMCA Concrete in Practice CIP 8: Discrepancies in Yield (rev. 2016)',
    url: 'https://www.nrmca.org/wp-content/uploads/2021/01/08pr.pdf',
    supports:
      'Order allowance: "Include an allowance of 4 to 10 percent over plan dimensions for waste, overexcavation and other contingencies." Ready-mixed concrete is sold by volume of fresh concrete in cubic yards.',
    accessed: '2026-12-02',
    limitations: 'Industry guidance for ready-mixed concrete; the right allowance depends on the site and the crew.',
  },
  'nm-emnrd-conversion': {
    id: 'nm-emnrd-conversion',
    name: 'New Mexico Energy, Minerals and Natural Resources Department: Conversion Factors for Construction Materials and Common Minerals (adapted from BLM H-3890-1)',
    url: 'https://www.emnrd.nm.gov/mmd/wp-content/uploads/sites/5/ConvFctrs.pdf',
    supports:
      'Short tons per cubic yard: gravel 1/4"–2" 1.42; sand 1.45; topsoil 0.8; fill dirt 0.8; base course 1.25; limestone 1.3.',
    accessed: '2026-12-02',
    limitations:
      'Average conversion factors with no moisture or compaction stated and no date on the table. Real loads vary with moisture, grading and how the material is measured; suppliers weigh what they sell.',
  },
  'wisdot-weight-volume': {
    id: 'wisdot-weight-volume',
    name: 'Wisconsin DOT research report WHRP 0092-22-05: Weight-Volume Relationships and Conversion Factors for Soils and Aggregates of Wisconsin (December 2023)',
    url: 'https://wisconsindot.gov/documents2/research/0092-22-05-final-report.pdf',
    supports:
      'Measured conversion factors for compacted crushed aggregate base: dense graded base 3/4-inch 1.80–1.86 tons per cubic yard; select crushed material 1.77–1.81 tons per cubic yard (Table E2).',
    accessed: '2026-12-02',
    limitations: 'Measured on Wisconsin aggregates, compacted in place. Other quarries and loose (uncompacted) stone differ.',
  },
  'nrcs-bulk-density': {
    id: 'nrcs-bulk-density',
    name: 'USDA NRCS Soil Quality Indicators: Bulk Density (June 2008)',
    url: 'https://www.nrcs.usda.gov/sites/default/files/2023-01/Soil%20Quality-Indicators-Bulk%20Density.pdf',
    supports:
      'Soil bulk density depends on texture and compaction: ideal below 1.60 g/cm³ for sandy, 1.40 for silty and 1.10 for clayey soils; a medium-textured soil with about 50% pore space is about 1.33 g/cm³. Used to explain why soil weight varies.',
    accessed: '2026-12-02',
    limitations: 'Dry bulk density of soil in place. Bagged and delivered soil is looser and often moist, so its weight per volume differs.',
  },
  'umn-mulching': {
    id: 'umn-mulching',
    name: 'University of Minnesota Extension: Mulching for soil and garden health (reviewed 2026)',
    url: 'https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/mulching-for-soil-and-garden-health',
    supports: 'Apply mulch 2 to 4 inches deep; keep a clear space between mulch and plant stems or tree trunks.',
    accessed: '2026-12-02',
    limitations: 'General garden advice for Minnesota; the right depth depends on the mulch and the plants.',
  },
  'msu-p2301': {
    id: 'msu-p2301',
    name: 'Mississippi State University Extension Publication 2301: Mulches for the Landscape',
    url: 'https://extension.msstate.edu/publications/mulches-for-the-landscape',
    supports:
      'Application depths by material (e.g. pine or hardwood bark 2–3 in; wood chips 2–4 in; pine needles and straw 6–8 in); one cubic yard equals 27 cubic feet; pull mulch back from trunks.',
    accessed: '2026-12-02',
    limitations: 'Written for the southern US; depths are guidance, not rules.',
  },
  'glidden-94900hd': {
    id: 'glidden-94900hd',
    name: 'PPG Glidden Ultra 94900HD Interior Latex technical data sheet (edition January 2024)',
    url: 'https://buyat.ppg.com/rep_pafpainttools_files/Glidden%20Canada/GLD_94900HD_CAEN.pdf',
    supports:
      'Spreading rate per coat: 37 m² (400 ft²) per 3.78 L; coverage figures do not include loss due to surface irregularities and porosity.',
    accessed: '2026-12-02',
    limitations: 'One product. Other paints state different rates; always use the figure on your own can.',
  },
  'glidden-gps3000': {
    id: 'glidden-gps3000',
    name: 'PPG Glidden Speed-Wall GPS-3000 Interior Eggshell technical data sheet (2/2018)',
    url: 'https://buyat.ppg.com/rep_pafpainttools_files/GLIDDEN/GPS-3000.pdf',
    supports:
      'Approximately 300–400 sq ft (27.9–37.2 m²) per US gallon on smooth, non-porous surfaces; porous substrates may need more than one coat.',
    accessed: '2026-12-02',
    limitations: 'One product line. The range is for smooth, non-porous surfaces only.',
  },
  'irc-r311-boise': {
    id: 'irc-r311-boise',
    name: 'City of Boise IRC Code Handout #437: Stair Treads & Risers, IRC Section R311.7.5 (02/2022)',
    url: 'https://www.cityofboise.org/media/14405/437-treads-risers_march-2022.pdf',
    supports:
      'US International Residential Code R311.7.5: riser height not more than 7¾ in (196 mm); tread depth not less than 10 in (254 mm); risers and treads within a flight may vary by no more than 3/8 in; risers may slope up to 30° from vertical; open risers more than 30 in above the floor below must not pass a 4 in sphere; winder treads at least 10 in deep at the walkline and 6 in at any point; nosings project 3/4 to 1¼ in (radius at most 9/16 in or bevel at most 1/2 in), not required where treads are at least 11 in deep.',
    accessed: '2026-12-21',
    limitations: 'A city handout quoting the IRC. States and cities adopt different editions and amendments; check with your building department.',
  },
  'uk-adk-2013': {
    id: 'uk-adk-2013',
    name: 'UK Government: Approved Document K, Protection from falling, collision and impact (2013 edition, England)',
    url: 'https://assets.publishing.service.gov.uk/media/60d5bdcde90e07716f516cfd/Approved_Document_K.pdf',
    supports:
      'Private stairs (Table 1.1): rise 150–220 mm, going 220–300 mm, maximum pitch 42°, 2R + G normally 550–700 mm; minimum headroom 2 m.',
    accessed: '2026-12-02',
    limitations: 'England only; Wales, Scotland, Northern Ireland, Canada and Australia have their own rules.',
  },
  'uwex-board-foot': {
    id: 'uwex-board-foot',
    name: 'University of Wisconsin-Extension: What Is a Board Foot? (Forest and Wildlife Ecology Fact Sheet No. 42, August 1989)',
    url: 'https://forestry.extension.wisc.edu/files/2023/05/fem_042.pdf',
    supports:
      'A board foot is a piece 1 in thick, 12 in wide and 12 in long (144 cubic inches). Board feet = thickness (in) × width (in) × length (ft) ÷ 12, normally using nominal sizes; actual sizes give the exact wood volume.',
    accessed: '2026-12-02',
    limitations: 'An older fact sheet; the definition itself is standard and unchanged.',
  },
  'vdof-board-foot': {
    id: 'vdof-board-foot',
    name: 'Virginia Department of Forestry: Glossary, Board Foot',
    url: 'https://dof.virginia.gov/glossary/board-foot',
    supports: 'One board foot is 144 cubic inches: a board 1 in thick, 12 in wide and 12 in long.',
    accessed: '2026-12-02',
    limitations: 'A glossary definition only; no worked examples.',
  },
  'gaf-bundles': {
    id: 'gaf-bundles',
    name: 'GAF: How Many Bundles of Shingles Are in a Square? (Roof Views blog, 24 August 2026)',
    url: 'https://www.gaf.com/en-us/blog/your-home/how-many-bundles-of-shingles-are-in-a-square---63a47862-f7e1-4e73-abcf-8d09917a8b8d',
    supports:
      'A roofing square is 100 sq ft. Standard 3-tab and architectural shingles are 3 bundles per square; some specialty shingles need up to 5. Add about 10–15% for trim and waste.',
    accessed: '2026-12-02',
    limitations: 'A manufacturer article; bundle coverage differs by product, so check the wrapper.',
  },
  'iko-bundles': {
    id: 'iko-bundles',
    name: 'IKO North America: How Many Shingles Do I Need for My Roof? (19 July 2023)',
    url: 'https://www.iko.com/na/blog/how-many-shingles-in-a-bundle/',
    supports:
      'A square is 100 sq ft; most shingles are 3 bundles per square (about 33.3 sq ft per bundle) but some products cover 20–25 sq ft per bundle. Waste of about 10–15% as a general range.',
    accessed: '2026-12-02',
    limitations: 'Product figures are IKO’s; other brands differ.',
  },
  'jlc-shingles': {
    id: 'jlc-shingles',
    name: 'Journal of Light Construction: JLC Field Guide, Asphalt Shingles (1 January 2023)',
    url: 'https://www.jlconline.com/how-to/roofing/asphalt-shingles/asphalt-shingles-field-guide/',
    supports:
      '1 square = 100 sq ft of roof; most asphalt shingles are sold 3 bundles per square. Add 10% of roof area for waste, plus extra for hips, valleys, ridges and starter courses.',
    accessed: '2026-12-02',
    limitations: 'A trade guide; the hip, valley and starter allowances are not included in our calculator.',
  },
  'awc-dca6': {
    id: 'awc-dca6',
    name: 'American Wood Council: DCA 6, Prescriptive Residential Wood Deck Construction Guide (based on the 2015 IRC; copy hosted by the City of Franklin, TN)',
    url: 'https://www.franklintn.gov/home/showpublisheddocument/32481/637341115570330000',
    supports:
      'Decking is 2 in nominal lumber or span-rated decking, attached to each joist with 2 nails or 2 #8 screws, spaced approximately 1/8 in apart, and each board bears on at least 3 joists. Joist span tables are given for 12, 16 and 24 in spacing.',
    accessed: '2026-12-02',
    limitations: 'A prescriptive guide for one IRC edition; local codes and decking manufacturers may require different spacing.',
  },
  'millard-fences': {
    id: 'millard-fences',
    name: 'Millard Lumber: Building Wood Fences (PDF guide)',
    url: 'https://www.millardlumber.com/wp-content/uploads/2015/04/Building-Wood-Fences.pdf',
    supports: 'Set fence posts about 6 to 8 ft apart; bury about 1/3 of the post’s total length; keep the bottom rail at least 2 in above the ground.',
    accessed: '2026-12-02',
    limitations: 'A lumber dealer’s guide, undated. Frost depth and local rules can require deeper posts.',
  },
  'lowes-fence-tips': {
    id: 'lowes-fence-tips',
    name: 'Lowe’s: Wood Fence Installation Tips, Installing Posts and Pickets (PDF)',
    url: 'https://www.lowes.com/pdf/1206_Wood_Fence_Installation_Tips_-_Installing_Posts_and_Pickets_V5.pdf',
    supports: 'Use one rail (stringer) for each 2 ft of post height, with the bottom stringer at least 6 in above the ground.',
    accessed: '2026-12-02',
    limitations: 'A retailer’s guide, undated; not a code.',
  },
  'unilock-patio-base': {
    id: 'unilock-patio-base',
    name: 'Unilock: Residential Patio, Typical Base (cross-section drawing)',
    url: 'https://contractor.unilock.com/hardscape-education-documents/paver_patio_typical_base-pdf',
    supports: 'Residential walkway or patio: minimum compacted base 6 in (150 mm) to 8 in (200 mm), with a 1 in (25 mm) sand setting bed.',
    accessed: '2026-12-02',
    limitations: 'The drawing says it is for preliminary design only. Soil, climate and traffic change the base needed.',
  },
  'mu-g6930': {
    id: 'mu-g6930',
    name: 'University of Missouri Extension: Building Brick Walks and Patios (G6930)',
    url: 'https://extension.missouri.edu/media/wysiwyg/Extensiondata/Pub/pdf/agguides/hort/g06930.pdf',
    supports: 'For brick paving, a tamped 3 to 4 in layer of crushed stone and a 1/2 in layer of coarse sand; slope a patio about 1 in per 8 ft away from the house.',
    accessed: '2026-12-05',
    limitations: 'Written for brick on a light-duty base; concrete paver makers often specify a deeper base.',
  },
  'fanniemae-ansi': {
    id: 'fanniemae-ansi',
    name: 'Fannie Mae: Standardizing Property Measuring Guidelines, Updated Guidance and Frequently Asked Questions (June 2025), with Selling Guide B4-1.3-05',
    url: 'https://singlefamily.fanniemae.com/media/30266/display',
    supports:
      'Appraisals for Fannie Mae loans measure gross living area with ANSI Z765-2021: measurements to the nearest inch or tenth of a foot; final square footage to the nearest whole square foot; finished areas need a ceiling height of at least 7 ft (sloped ceilings: at least 50% of the room at 7 ft and no part under 5 ft); stairs count on the floor they descend from; openings to the floor below (such as two-story foyers) are not counted; any space partly or fully below grade is reported separately.',
    accessed: '2026-12-02',
    limitations:
      'Applies to appraisals for loans Fannie Mae buys. Real estate listings, builders, tax assessors and some states may measure differently. The ANSI standard itself is a paid document and was not read directly.',
  },
  'nist-ps20': {
    id: 'nist-ps20',
    name: 'NIST: Voluntary Product Standard PS 20-20, American Softwood Lumber Standard (January 2020)',
    url: 'https://www.nist.gov/document/doc-ps-20-20-american-softwood-lumber-standard',
    supports:
      'Board feet = nominal thickness (in) × nominal width (ft) × length (ft) (section 2.2). Minimum dry dressed sizes (Table 3): nominal 1 in = 3/4 in; 2 = 1-1/2; 4 = 3-1/2; widths 6 = 5-1/2, 8 = 7-1/4, 10 = 9-1/4, 12 = 11-1/4 in. Nominal sizes are not dressed sizes (3.4.4).',
    accessed: '2026-12-03',
    limitations: 'US softwood lumber only. Hardwood lumber, imported lumber and metric timber follow other rules. Sizes are minimums for dry lumber; green lumber is slightly larger.',
  },
  'quikrete-setting-posts': {
    id: 'quikrete-setting-posts',
    name: 'QUIKRETE: Project Setting Posts (PDF instructions, undated) and Setting Posts in Concrete web page',
    url: 'https://www.quikrete.com/PDFs/Projects/SettingPosts.pdf',
    supports:
      'Posthole diameter 3 times the post diameter; hole depth 1/3 of the overall post length plus 6 in for a gravel base (the web page says 1/3 to 1/2 of the above-ground length plus 6 in); 6 in of tamped gravel in the bottom; fill concrete to 3–4 in below the top; structural posts at least 6 in below the frost line; tube forms recommended in loose or sandy soil.',
    accessed: '2026-12-03',
    limitations: 'Manufacturer instructions, undated; the PDF and web page word the depth rule differently. Local codes and fence makers may require other depths.',
  },
  'quikrete-1004-60': {
    id: 'quikrete-1004-60',
    name: 'QUIKRETE Fast Setting Concrete Mix (No. 1004-60) data sheet, undated',
    url: 'https://www.quikrete.com/PDFs/DATA_SHEET-Fast%20Setting%20Concrete%20Mix%20%201004-60.pdf',
    supports:
      '60 lb bag yields approximately 0.45 cu ft of concrete; final set in 20 to 40 minutes; wait at least 4 hours before heavy loads; for posts, hole diameter 3 times the post diameter and depth one-half of the above-ground post height.',
    accessed: '2026-12-03',
    limitations: 'One product and bag size; other brands and bag sizes differ.',
  },
  'larimer-stairs': {
    id: 'larimer-stairs',
    name: 'Larimer County (Colorado) Community Development: Stairways (Residential) handout, undated',
    url: 'https://www.larimer.gov/sites/default/files/stairways-residential0.pdf',
    supports:
      'Residential stairs: clear width at least 36 in (handrails may project up to 4.5 in each side); headroom at least 80 in; risers at most 7.75 in; treads at least 10 in; risers and treads may vary at most 3/8 in in a flight; no more than 12 ft of rise without a landing; landings at least as wide as the stair and 36 in deep; handrails 34–38 in above the nosings; guards where the drop is more than 30 in, at least 36 in high.',
    accessed: '2026-12-03',
    limitations: 'A county handout that does not name the code edition. Each US state and city adopts its own edition and amendments; check with your building department.',
  },
  geometry: {
    id: 'geometry',
    name: 'Standard geometry (area and volume formulas)',
    supports:
      'Rectangle area = length × width; circle area = π × (diameter ÷ 2)²; triangle area = base × height ÷ 2; rectangular prism volume = length × width × depth; cylinder volume = π × r² × height; right-angle trigonometry: angle = arctan(rise ÷ run), sloped length = √(rise² + run²).',
    accessed: '2026-12-02',
    limitations: 'Real pours and excavations are never perfectly square or level; see each calculator’s limitations.',
  },
  'quikrete-driveways': {
    id: 'quikrete-driveways',
    name: 'QUIKRETE project instructions: Concrete Driveways and Curbs (PDF, undated)',
    url: 'https://www.quikrete.com/PDFs/Projects/ConcreteDrivewaysAndCurbs.pdf',
    supports:
      'Driveway thickness depends on the weight of the vehicles: 4 in (100 mm) is sufficient for passenger cars only; 5 or 6 in (125 to 150 mm) is recommended for trucks and other heavy vehicles.',
    accessed: '2026-12-03',
    limitations: 'Manufacturer guidance, not a code. Soil, climate and local rules can call for more.',
  },
  'crc-r506-2025': {
    id: 'crc-r506-2025',
    name: '2025 California Residential Code, Section R506: Concrete Floors (on Ground), via gocodebook.com',
    url: 'https://gocodebook.com/library/us/ca/ca-residential-code/chapter-5-floors/section-r506-concrete-floors-on-ground',
    supports:
      'R506.1: concrete slab-on-ground floors not less than 3 1/2 in (89 mm) thick. R506.3.2: a 4 in thick base course of clean graded sand, gravel or crushed stone where the slab is below grade (not required on well-drained or sand-gravel soils).',
    accessed: '2026-12-03',
    limitations: 'California edition of the International Residential Code, for floors inside buildings. Other states adopt their own editions; check with your building department.',
  },
  'behr-paint-room': {
    id: 'behr-paint-room',
    name: 'Behr: How-To Paint a Room in 11 Simple Steps (web page, undated)',
    url: 'https://www.behr.com/consumer/how-to/interior/how-to-paint-a-room',
    supports:
      'Most paint projects require two coats for full coverage; darker shades often need two full coats and sometimes a third; painting over a dark wall may need an extra coat or a tinted primer.',
    accessed: '2026-12-03',
    limitations: 'Manufacturer advice. The number of coats depends on the colour, the surface and the paint.',
  },
  'dunn-edwards-interior': {
    id: 'dunn-edwards-interior',
    name: 'Dunn-Edwards: How to Paint Your Home’s Interior (brochure ESA0302, 10/25)',
    url: 'https://www.dunnedwards.com/wp-content/uploads/2026/03/How-to-Paint-Int-pages-10-9-25.pdf',
    supports:
      'Average paint spread rate is 300–350 sq ft per gallon, though it varies by paint. Estimate: wall area minus about 21 sq ft per door and 15 sq ft per window, ÷ 350, × 2 coats.',
    accessed: '2026-12-03',
    limitations: 'Manufacturer brochure; use the spread rate printed on your own can.',
  },
  'umd-raised-beds': {
    id: 'umd-raised-beds',
    name: 'University of Maryland Extension: Filling raised beds (J. Traunfeld, spring 2019)',
    url: 'https://extension.umd.edu/resource/soil-fill-raised-beds/',
    supports:
      'Raised beds on hard surfaces: at least 8 in deep for leafy greens, beans and cucumbers, 12–24 in for pepper, tomato and squash. Over compacted or clay soil, add compost and purchased topsoil in a 1:2 or 1:1 ratio. On hard surfaces, compost and soilless mix 1:1, with topsoil up to 20% by volume for beds at least 16 in deep.',
    accessed: '2026-12-03',
    limitations: 'Written for Maryland gardens. It notes that topsoil sales are not regulated in Maryland.',
  },
  'ct-caes-topsoil': {
    id: 'ct-caes-topsoil',
    name: 'Connecticut Agricultural Experiment Station: Topsoil for the home landscape (23 July 2026)',
    url: 'https://portal.ct.gov/caes/knowledge-base/articles/topsoil-for-the-home-landscape',
    supports:
      'Lawns grow best on a minimum of 6 in of well-drained topsoil; woody plants often require more. New soil should total at least 6 in deep, installed at a uniform depth; it is best to mix half of the new soil into the existing soil.',
    accessed: '2026-12-03',
    limitations: 'General guidance for Connecticut; soil tests and local conditions decide the details.',
  },
  'okstate-raised-beds': {
    id: 'okstate-raised-beds',
    name: 'Oklahoma State University Extension fact sheet: Raised Bed Gardening (D. Hillock, S. Mitchell)',
    url: 'https://extension.okstate.edu/fact-sheets/raised-bed-gardening',
    supports:
      'A 6 in rise above the existing grade greatly improves drainage; beds can be 18 to 24 in tall for gardeners who sit; maximum recommended width about 4 ft (reach about 2 ft from each side); 8 ft is an average length; add about 2 in of compost every spring and fall.',
    accessed: '2026-12-03',
    limitations: 'Undated fact sheet for Oklahoma gardens.',
  },
  'quikrete-1102': {
    id: 'quikrete-1102',
    name: 'QUIKRETE Mortar Mix (No. 1102) product data sheet, revised November 2020',
    url: 'https://www.quikrete.com/PDFs/DATA_SHEET-Mortar%20Mix%201102.pdf',
    supports:
      'Yield: each 80 lb (36.2 kg) bag lays up to 37 standard bricks or 13 standard 8 × 8 × 16 in (200 × 200 × 405 mm) blocks. The QUIKRETE Mason Mix (No. 1136) data sheet gives the same yield. Mortar bed about 1/2 to 3/4 in thick.',
    accessed: '2026-12-05',
    limitations: 'One brand; "up to" is a best case. Joint thickness, filled cores and waste change how many bags are used.',
  },
  'tpub-cmu-sizes': {
    id: 'tpub-cmu-sizes',
    name: 'Builder 3 & 2 training manual: Block Sizes and Shapes (Integrated Publishing, tpub.com)',
    url: 'https://tpub.com/builder2n3/101.htm',
    supports:
      'Concrete block sizes are nominal: a unit measuring 7 5/8 × 7 5/8 × 15 5/8 in is called an 8 × 8 × 16 in block; laid with 3/8 in mortar joints it occupies exactly 8 × 8 × 16 in. So one standard block covers 16 × 8 in = 128 sq in of wall face.',
    accessed: '2026-12-05',
    limitations: 'US block sizes. Metric blocks (for example 440 × 215 mm faces in the UK) differ, so enter your own size.',
  },
  'unilock-retaining-walls': {
    id: 'unilock-retaining-walls',
    name: 'Unilock: Retaining Wall How-To Build (contractor guide PDF)',
    url: 'https://contractor.unilock.com/storage/sites/2/2024/03/How-to-build_Retaining-Walls_LR.pdf',
    supports:
      'Trench 8 in deeper than one wall block and twice as wide; 6 in (15 cm) of 3/4 in open-graded gravel (ASTM No. 57) as the base; drainage gravel at least 14 in (35 cm) behind the face of the wall; walls over 36 in (90 cm) need product guidelines and a professional engineer; caps fixed with concrete adhesive.',
    accessed: '2026-12-05',
    limitations: 'One manufacturer’s general guide, undated. Follow the instructions for the block you buy.',
  },
  'energystar-r-values': {
    id: 'energystar-r-values',
    name: 'ENERGY STAR: Recommended Home Insulation R-Values (based on the 2021 IECC, Table R402.1.3)',
    url: 'https://www.energystar.gov/saveathome/seal_insulate/identify-problems-you-want-fix/diy-checks-inspections/insulation-r-values',
    supports:
      'Attic, uninsulated: R30 (zone 1), R49 (zones 2–3), R60 (zones 4–8). Attic with 3–4 in already: R25 (zone 1), R38 (zones 2–3), R49 (zones 4–8). Floors: R13 (zones 1–2), R19 (zones 3–4B), R30 (zones 4C–6), R38 (zones 7–8).',
    accessed: '2026-12-05',
    limitations: 'Recommendations for retrofitting existing wood-framed US homes; local codes can require different values.',
  },
  'oc-atticat-chart': {
    id: 'oc-atticat-chart',
    name: 'Owens Corning: PINK Blown-In Insulation with the AttiCat system, coverage chart (Lowe’s product document, © 2019, reorder G246973)',
    url: 'https://pdf.lowes.com/productdocuments/d773c670-9f8b-4658-86a0-b28ebdcd1382/11995738.pdf',
    supports:
      'For a 27.5 lb bag, thickness needed and bags per 1,000 sq ft: R-19 7 in, 9 bags; R-22 8 in, 11; R-26 9.5 in, 13; R-30 10.75 in, 15; R-38 13.5 in, 19; R-44 15.5 in, 23; R-49 17 in, 25; R-60 20.5 in, 32.',
    accessed: '2026-12-05',
    limitations: 'Retail flyer with rounded bag counts for one product; the chart on the bag is the authority. Minnesota requires extra depth for R-49 and R-60.',
  },
  'greenfiber-sanctuary': {
    id: 'greenfiber-sanctuary',
    name: 'Greenfiber SANCTUARY cellulose insulation, attic coverage chart (PM-6.3328 Rev E, 01/23)',
    url: 'https://www.greenfiber.com/uploads/documents/SANCTUARY-Attic-Card.pdf',
    supports:
      'For a 25 lb bag, maximum sq ft per bag and initial installed thickness: R-19 44.2 sq ft, 5.7 in; R-22 38.0, 6.6 in; R-30 25.9, 8.9 in; R-38 19.0, 11.2 in; R-44 15.7, 12.9 in; R-49 14.1, 14.3 in; R-60 11.6, 17.3 in. Do not exceed the maximum coverage per bag.',
    accessed: '2026-12-05',
    limitations: 'One product and blowing machine setting; other cellulose products have different charts. Settled thickness is less than installed thickness.',
  },
  'jm-r19-batts': {
    id: 'jm-r19-batts',
    name: 'Johns Manville R-19 kraft-faced fiberglass batts, 15 × 93 in (Lowe’s product listing)',
    url: 'https://www.lowes.com/pd/R-19-Wall-Kraft-faced-Fiberglass-Batt-Insulation-87-18-sq-ft-15-in-W-x-93-in-L/3006176',
    supports: 'Example package coverage: one bag of R-19 batts, 15 in wide × 93 in long, covers 87.18 sq ft.',
    accessed: '2026-12-05',
    limitations: 'One product listing; package sizes vary by brand, R-value and width.',
  },
  'usg-plus3': {
    id: 'usg-plus3',
    name: 'USG Sheetrock Brand Plus 3 Joint Compound submittal sheet (J498A, rev. 6-22); same figure in Total Lite (J2069, rev. 4-25)',
    url: 'https://www.usg.com/content/dam/USG_Marketing_Communications/united_states/product_promotional_materials/finished_assets/usg-total-lite-joint-compound-submittal-en-j2069.pdf',
    supports: 'Coverage: approximately 9.4 gal per 1,000 sq ft (38.3 L per 100 m²) of gypsum panels.',
    accessed: '2026-12-05',
    limitations: 'Ready-mixed lightweight compounds from one maker; other compounds, textures and finish levels use different amounts.',
  },
  'usg-joint-tape': {
    id: 'usg-joint-tape',
    name: 'USG Product Data: Joint Tapes (MH1178, rev. 5-99)',
    url: 'https://www.usg.com/content/dam/USG_Marketing_Communications/united_states/product_promotional_materials/finished_assets/joint-tapes-industrial-construction-data-MH1178.pdf',
    supports: 'SHEETROCK Brand paper joint tape coverage: approximately 370 ft per 1,000 sq ft (121.4 m per 100 m²) of gypsum panels.',
    accessed: '2026-12-05',
    limitations: 'An older (1999) product data sheet; the actual length depends on the sheet layout and the number of corners.',
  },
  'quikrete-paver-sand': {
    id: 'quikrete-paver-sand',
    name: 'QUIKRETE Patio Paver Base Sand (No. 1150-49) and Jointing Sand (No. 1150-59) data sheet (© 2018)',
    url: 'https://www.quikrete.com/PDFs/DATA_SHEET-Patio%20Paver%20Sands%201150-49%20-59.pdf',
    supports: 'Spread patio paver sand 1 to 2 in (25 to 50 mm) deep over the compacted base; sold in 50 lb (22.7 kg) bags; joints may need refilling several times in the first two weeks as the sand settles.',
    accessed: '2026-12-05',
    limitations: 'One manufacturer; the data sheet gives no yield per bag.',
  },
  'quikrete-sand-bag': {
    id: 'quikrete-sand-bag',
    name: 'QUIKRETE 50 lb All-Purpose Sand (Lowe’s product listing)',
    url: 'https://www.lowes.com/pd/QUIKRETE-50-lb-All-Purpose-Sand/3048145',
    supports: 'Bag size: one 50 lb bag of QUIKRETE sand is 0.5 cu ft.',
    accessed: '2026-12-05',
    limitations: 'Retail listing for one product; other bags and metric bags differ, so the bag size can be changed.',
  },
  'sek-polysweep': {
    id: 'sek-polysweep',
    name: 'SEK Corporation: PolySweep polymeric sand product information (Mutual Materials PDF)',
    url: 'https://www.mutualmaterials.com/wp-content/uploads/2016/03/PolySweepInfo.pdf',
    supports: 'Coverage per 50 lb bag: standard pavers 75–100 sq ft, tumbled pavers 40–75 sq ft, natural or cast stone 25–50 sq ft; coverage varies with the shape, size and depth of the pavers and the joint width.',
    accessed: '2026-12-05',
    limitations: 'One product, undated. Wide joints and thick pavers use much more; follow the chart on your bag.',
  },
  'icpi-tech-spec-3': {
    id: 'icpi-tech-spec-3',
    name: 'Interlocking Concrete Pavement Institute: Tech Spec 3, Edge Restraints for Interlocking Concrete Pavements',
    url: 'https://icpi.org/s/Tech-Spec-3-Edge-Restraints.pdf',
    supports: 'Edge restraints are required along the perimeter of interlocking concrete pavements and where the pavement material changes; vertical walls of buildings can also act as the restraint. Plastic edging spikes go into the aggregate base, never into soil, and the base should extend past the restraint.',
    accessed: '2026-12-25',
    limitations: 'Gives no spike spacing for plastic or metal edging; it defers to the manufacturer.',
  },
  'dimex-paver-restraint': {
    id: 'dimex-paver-restraint',
    name: 'Dimex: Paver Restraint Installation Guide (Home Depot product PDF)',
    url: 'https://images.thdstatic.com/catalog/pdfImages/9b/9bb84c51-bbe8-498b-a00b-fc4029eb5b1d.pdf',
    supports: 'Recommended distance between spikes is 1 to 1 1/2 ft, depending on the shape of the installation and the soil; spikes up to 3/8 in diameter.',
    accessed: '2026-12-25',
    limitations: 'One manufacturer. Other edging systems can use different spacing; follow the instructions for your product.',
  },
  'custom-polyblend-plus': {
    id: 'custom-polyblend-plus',
    name: 'Custom Building Products: Polyblend Plus Sanded Grout technical data sheet (TDS-360, published 3/22/2023)',
    url: 'https://www.custombuildingproducts.com/wp-content/uploads/TDS-360-Polyblend-Plus-TDS-English.pdf',
    supports:
      'Coverage per 25 lb bag, e.g. 12 × 12 × 3/8 in tile: 348 sq ft at 1/8 in joints, 234 at 3/16, 177 at 1/4, 121 at 3/8, 92 at 1/2; 18 × 18 × 3/8 in: 518, 348, 262, 177, 135; 4 1/4 × 4 1/4 × 1/4 in: 192, 131, 101, 71, 56. Worked back through the joint geometry, every row is 385–402 cu in of joint per bag.',
    accessed: '2026-12-05',
    limitations: 'One sanded grout; the chart is for estimating and coverage varies with installation practice. The 385 cu in per bag figure is our calculation from the chart.',
  },
  'custom-versabond': {
    id: 'custom-versabond',
    name: 'Custom Building Products: VersaBond Professional Tile Mortar (TDS-119)',
    url: 'https://www.custombuildingproducts.com/products/setting-materials/polymer-modified-thin-set-mortars/versabond/versabond.aspx',
    supports: 'Coverage per 50 lb bag: 1/4 × 1/4 in square notch 90–100 sq ft; 1/4 × 3/8 in square notch 60–67 sq ft. At least 80% mortar contact in dry areas and 95% in wet areas and exteriors.',
    accessed: '2026-12-05',
    limitations: 'Estimates for one mortar; coverage varies with trowel angle, substrate and tile back. An older sell sheet lists 85–95 sq ft for the 1/4 × 1/4 in notch.',
  },
  'custom-nslt': {
    id: 'custom-nslt',
    name: 'Custom Building Products: Natural Stone & Large Tile Premium Mortar',
    url: 'https://www.custombuildingproducts.com/products/natural-stone-large-tile-premium-mortar',
    supports: 'Coverage per 50 lb bag: 1/2 × 1/2 in square notch 42–47 sq ft (with a note that CUSTOM prefers slant, U- or V-notch large-format trowels for thick beds); 3/4 × 9/16 in U-notch 34–38 sq ft at 45°.',
    accessed: '2026-12-05',
    limitations: 'One mortar; follow the trowel the tile and mortar makers recommend.',
  },
  'bia-tn10': {
    id: 'bia-tn10',
    name: 'Brick Industry Association Technical Note 10: Dimensioning and Estimating Brick Masonry (February 2009)',
    url: 'https://gobrick.com/media/file/10-dimensioning-and-estimating-brick-masonry.pdf',
    supports:
      'Table 4: brick per 100 sq ft of wall and cubic feet of mortar per 1000 brick (3/8 in / 1/2 in joints): modular 4 × 2 2/3 × 8 in nominal 675 (8.1 / 10.3), engineer modular 563 (8.5 / 10.8), utility 4 × 4 × 12 in 300 (12.3 / 15.7), standard 655 (14.5 / 17.8), queen 550 (12.2 / 13.5), king 455 (14.2 / 16.0). At least 5% is added to net brick quantities for breakage and waste; add 15 to 25% to net mortar quantities.',
    accessed: '2026-12-12',
    limitations: 'US brick sizes. Non-modular sizes vary within a range, so counts are approximate; check the size of the brick you buy.',
  },
  'wienerberger-brick-size': {
    id: 'wienerberger-brick-size',
    name: 'Wienerberger UK: Does brick size matter? (May 2019)',
    url: 'https://www.wienerberger.co.uk/tips-and-advice/brickwork/does-brick-size-matter.html',
    supports: 'UK bricks are made to a standard size of 215 mm long, 102.5 mm wide and 65 mm high, laid with a nominal 10 mm mortar joint.',
    accessed: '2026-12-12',
    limitations: 'One manufacturer’s article. Imperial-size and special bricks used in older UK houses differ.',
  },
  'az-ext-importing-topsoil': {
    id: 'az-ext-importing-topsoil',
    name: 'University of Arizona Cooperative Extension, Yavapai County: Importing Topsoil (Backyard Gardener, Jeff Schalau, 21 March 2001)',
    url: 'https://cales.arizona.edu/yavapai/anr/hort/byg/archive/importingtopsoil.html',
    supports: 'Topsoil is the darker surface layer made rich by decomposed organic matter. Cheap “topsoil” may really be fill, which is often subsoil with little or no organic matter, and free fill can carry debris or weed seeds. When adding soil for plants, spread at least 4 inches and mix it into the soil below.',
    accessed: '2026-12-15',
    limitations: 'Extension newspaper column for Arizona gardeners; general advice, no volumes or weights.',
  },
  'cmha-cinder-block': {
    id: 'cmha-cinder-block',
    name: 'Concrete Masonry & Hardscapes Association: What is the difference between a “cinder block” and a “concrete block”? (CMU-FAQ-014-14, revised 2014)',
    url: 'https://www.cmha.org/resource/cmu-faq-014/',
    supports: 'Cinder blocks and concrete blocks are essentially the same product, made from water, cement and aggregate. Cinders were once used as a lightweight aggregate, but they are only one of several aggregates, so a block’s weight or age does not show whether it contains cinders.',
    accessed: '2026-12-13',
    limitations: 'Industry association FAQ about US concrete masonry units.',
  },
  'sakrete-pea-gravel': {
    id: 'sakrete-pea-gravel',
    name: 'Sakrete Pea Gravel product page (Sika Canada)',
    url: 'https://can.sika.com/en/do-it-yourself/sakrete-products/asphalt-repair-landscapingproducts/sands-gravels/sakrete-pea-gravel.html',
    supports: 'Pea gravel: round natural stone, 10 mm (3/8 in). A 30 kg (66 lb) bag yields about 0.67 cu ft (0.021 m³) uncompacted.',
    accessed: '2026-12-13',
    limitations: 'One brand and bag size; other bags and bulk loads differ.',
  },
  'homedepot-landscape-rocks': {
    id: 'homedepot-landscape-rocks',
    name: 'The Home Depot: Decorative Stones: Types of Landscaping Rocks (buying guide)',
    url: 'https://www.homedepot.com/c/ab/decorative-stones:-types-of-landscaping-rocks/9ba683603be9fa5395fab909779a2ea',
    supports: 'River rock sizes range from 3/8 in to 2 1/2 in. Pea gravel is a smaller size of river rock.',
    accessed: '2026-12-13',
    limitations: 'Retailer buying guide; sizes vary by supplier.',
  },
  'ncdot-rebar-table': {
    id: 'ncdot-rebar-table',
    name: 'North Carolina Department of Transportation, Structure Design Manual, Figure 10-1: Areas, weights and spacing of bars',
    url: 'https://connect.ncdot.gov/resources/Structures/Structure%20Design%20Manual/FIG10-01.pdf',
    supports:
      'Nominal diameter and weight of US reinforcing bars: #3 0.375 in, 0.376 lb/ft; #4 0.500 in, 0.668 lb/ft; #5 0.625 in, 1.043 lb/ft; #6 0.750 in, 1.502 lb/ft; #7 0.875 in, 2.044 lb/ft; #8 1.000 in, 2.670 lb/ft.',
    accessed: '2026-12-19',
    limitations: 'Nominal values for US inch-size bars. Bar size, spacing, cover and lap length for a slab come from the plans or local code.',
  },
} as const satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

export function getSource(id: SourceId): Source {
  return SOURCES[id];
}
