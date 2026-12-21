// Habiba Stores - the catalogue.
// This is the seed for the SQLite database and the single source of truth for
// the storefront: `npm run seed` writes it to data/habiba.db, `npm run build`
// reads the database back and renders the static site from it.
//
// Photos are free-licence Unsplash photographs (unsplash.com/license). Each
// entry carries the photo id it came from so it can be swapped for a real
// product shot later; see scripts/fetch-images.js.

export const store = {
  name: 'Habiba Stores',
  tagline: 'Furniture and home textiles, made for the way Egyptians live.',
  manager: 'Shady Eid',
  city: 'Tanta, Gharbia',
  country: 'Egypt',
  currency: 'EGP',
  shipping: 75, // flat delivery fee inside Egypt
  freeShippingOver: 2500,
  portfolio: 'https://ahmed-shady.beacon.host',
};

export const categories = [
  {
    slug: 'towels',
    name: 'Towels',
    tagline: 'Egyptian cotton, woven to last',
    intro:
      'Long-staple Egyptian cotton, woven in Mahalla and finished with a soft, dense pile. These are the towels that get softer with every wash.',
    image: 'photo-1617811449482-31093c8cee16',
  },
  {
    slug: 'bed-sheets',
    name: 'Bed Sheets',
    tagline: 'The part of the day you look forward to',
    intro:
      'Sateen, percale and stonewashed linen, cut to fit Egyptian mattress sizes. Cool in summer, warm in winter, quieter than you expect.',
    image: 'photo-1762199904138-d163fe89540a',
  },
  {
    slug: 'pillows-cushions',
    name: 'Pillows & Cushions',
    tagline: 'Small things, big difference',
    intro:
      'Cushion covers and filled pillows in linen, velvet and cotton. Change three cushions and the whole room changes with them.',
    image: 'photo-1611490135455-3a02bb9eb653',
  },
  {
    slug: 'curtains',
    name: 'Curtains',
    tagline: 'Light, handled properly',
    intro:
      'Sheer voile for daylight, lined drapes for the afternoon sun. Made to measure on request, ready-made in three drops.',
    image: 'photo-1509644851169-2acc08aa25b5',
  },
  {
    slug: 'sofas',
    name: 'Sofas & Seating',
    tagline: 'Built for long sittings',
    intro:
      'Beech frames, webbed seats, removable covers. Furniture for a house where the sitting room is used every day, not saved for guests.',
    image: 'photo-1590251024078-8a6d9f90b02d',
  },
  {
    slug: 'rugs',
    name: 'Rugs',
    tagline: 'Underfoot, under everything',
    intro:
      'Hand-knotted wool, flatweave cotton and jute, in sizes from a doorway to a full sitting room. Every rug is photographed flat so you can read the pattern.',
    image: 'photo-1603913996638-c01100417b4a',
  },
  {
    slug: 'table-linen',
    name: 'Table Linen',
    tagline: 'The table, set properly',
    intro:
      'Cotton and linen tablecloths, runners and napkins that survive a full Friday lunch and still iron flat.',
    image: 'photo-1647507146394-ea471abc800d',
  },
];

// price: whole EGP. compare_at: the old price when the piece is on offer.
export const products = [
  // ---------------------------------------------------------------- towels
  {
    slug: 'sakina-bath-towel-set',
    name: 'Sakina Bath Towel Set',
    category: 'towels',
    price: 690,
    compare_at: 820,
    badge: 'Bestseller',
    featured: 1,
    stock: 24,
    material: '100% Egyptian cotton, 600 gsm',
    sizes: 'Bath, Hand, Face',
    care: 'Machine wash at 40°, no fabric softener, tumble dry low',
    summary: 'Three towels in warm sand and clay, thick enough to wrap up in.',
    description:
      'A bath towel, a hand towel and a face towel in the same dye lot, so the set stays the same colour after a hundred washes. The pile is dense but the towel still dries overnight on a rail.',
    image: 'photo-1631015108968-ba3b87f89005',
  },
  {
    slug: 'nile-ribbed-hand-towel',
    name: 'Nile Ribbed Hand Towel',
    category: 'towels',
    price: 185,
    stock: 60,
    material: 'Egyptian cotton, ribbed weave',
    sizes: 'Hand, Guest',
    care: 'Machine wash at 40°, tumble dry low',
    summary: 'A narrow rib that dries fast and looks tidy folded on the rail.',
    description:
      'Woven with a fine rib so it takes up less space on the rail and dries quicker than a terry hand towel. Sold singly, in graphite, sand and off-white.',
    image: 'photo-1638232928539-6e91c47ddec5',
  },
  {
    slug: 'waffle-spa-towel',
    name: 'Waffle Spa Towel',
    category: 'towels',
    price: 320,
    badge: 'New',
    stock: 18,
    material: 'Cotton waffle weave, 400 gsm',
    sizes: 'Bath, Hand',
    care: 'Machine wash at 40°, line dry',
    summary: 'Light, quick-drying, and the one guests always ask about.',
    description:
      'A waffle weave that packs small and dries on a hook in an hour, which is why it ends up in the guest bathroom and then in the suitcase.',
    image: 'photo-1620000190821-abd8f262b86f',
  },
  {
    slug: 'cairo-bath-sheet',
    name: 'Cairo Bath Sheet',
    category: 'towels',
    price: 440,
    stock: 30,
    material: '100% Egyptian cotton, 700 gsm',
    sizes: '100 × 150 cm',
    care: 'Machine wash at 40°, tumble dry low',
    summary: 'Oversized, heavy, and cut long enough to actually cover you.',
    description:
      'A proper bath sheet rather than a large bath towel: 100 by 150 cm of 700 gsm cotton with a double-stitched hem that holds its shape.',
    image: 'photo-1666934209606-a955a12edd63',
  },

  // ------------------------------------------------------------ bed sheets
  {
    slug: 'layla-sateen-sheet-set',
    name: 'Layla Sateen Sheet Set',
    category: 'bed-sheets',
    price: 1490,
    featured: 1,
    stock: 14,
    material: '100% Egyptian cotton sateen, 300 thread count',
    sizes: 'Single, Double, Queen, King',
    care: 'Machine wash at 40°, iron on medium',
    summary: 'A soft sheen and a cool hand, in four Egyptian bed sizes.',
    description:
      'Sateen weave, so the surface is smooth and slightly lustrous without the slipperiness of polyester. The set is a fitted sheet, a flat sheet and two pillowcases, with a deep pocket for a 30 cm mattress.',
    image: 'photo-1564019472231-4586c552dc27',
  },
  {
    slug: 'white-duvet-cover',
    name: 'Everyday Duvet Cover',
    category: 'bed-sheets',
    price: 1180,
    stock: 20,
    material: 'Cotton percale, 200 thread count',
    sizes: 'Single, Double, Queen, King',
    care: 'Machine wash at 40°, tumble dry low',
    summary: 'Crisp percale with a hidden button placket. No print, no fuss.',
    description:
      'The duvet cover that goes with everything: plain white percale, a generous tuck-in flap at the bottom and buttons rather than a zip, because buttons last.',
    image: 'photo-1762199904164-fff3ac17fc9e',
  },
  {
    slug: 'stonewashed-linen-sheet-set',
    name: 'Stonewashed Linen Sheet Set',
    category: 'bed-sheets',
    price: 1690,
    badge: 'New',
    stock: 9,
    material: 'Washed European flax linen',
    sizes: 'Double, Queen, King',
    care: 'Machine wash at 30°, line dry, no iron needed',
    summary: 'Relaxed linen that starts soft and keeps getting softer.',
    description:
      'Stonewashed before it is cut, so there is no break-in period. Warm in winter, breathable in a Tanta August, and it is supposed to look a little rumpled.',
    image: 'photo-1444341658138-5fbf6377e0cf',
  },
  {
    slug: 'percale-everyday-set',
    name: 'Percale Everyday Set',
    category: 'bed-sheets',
    price: 890,
    compare_at: 1050,
    stock: 26,
    material: 'Cotton percale, 180 thread count',
    sizes: 'Single, Double, Queen',
    care: 'Machine wash at 40°, tumble dry low',
    summary: 'The set for the everyday bed, priced to buy two.',
    description:
      'A straightforward percale set that survives weekly washing and a hot iron. Fitted sheet, flat sheet and one pillowcase in the single, two in the larger sizes.',
    image: 'photo-1601276174812-63280a55656e',
  },

  // -------------------------------------------------------- pillows, cushions
  {
    slug: 'nubian-cushion-cover',
    name: 'Nubian Embroidered Cushion',
    category: 'pillows-cushions',
    price: 295,
    featured: 1,
    stock: 34,
    material: 'Cotton canvas, hand embroidery',
    sizes: '45 × 45 cm',
    care: 'Cover machine wash at 30°, dry flat',
    summary: 'Hand-embroidered motif on heavy cotton canvas. Cover only.',
    description:
      'The motif is worked by hand on a heavy canvas base, so no two covers sit exactly the same. Hidden zip, cover only, fits a 45 cm pad.',
    image: 'photo-1595622543083-5081cbe96e24',
  },
  {
    slug: 'velvet-throw-pillow',
    name: 'Velvet Throw Pillow',
    category: 'pillows-cushions',
    price: 340,
    stock: 41,
    material: 'Cotton velvet, feather pad included',
    sizes: '40 × 40 cm, 50 × 50 cm',
    care: 'Dry clean cover, plump the pad daily',
    summary: 'Deep colour, soft pile, and a feather pad that holds its shape.',
    description:
      'A short-pile cotton velvet that catches the light without looking shiny. Comes with a feather pad, which is the difference between a cushion that sits up and one that slumps.',
    image: 'photo-1553114552-c4ece3a33c93',
  },
  {
    slug: 'boucle-accent-cushion',
    name: 'Bouclé Accent Cushion',
    category: 'pillows-cushions',
    price: 420,
    badge: 'New',
    stock: 16,
    material: 'Wool-blend bouclé, feather pad included',
    sizes: '45 × 45 cm',
    care: 'Dry clean only',
    summary: 'Textured wool bouclé, the one that adds warmth to a grey sofa.',
    description:
      'A looped bouclé in undyed cream, backed with a plain cotton panel so it does not catch on a wool throw. Feather pad included.',
    image: 'photo-1696774276390-6ce82111140f',
  },
  {
    slug: 'linen-cushion-pair',
    name: 'Linen Cushion Pair',
    category: 'pillows-cushions',
    price: 380,
    compare_at: 460,
    stock: 22,
    material: 'Washed linen, covers only',
    sizes: '50 × 50 cm, pair',
    care: 'Machine wash at 30°, line dry',
    summary: 'Two washed-linen covers in clay and oat. Covers only.',
    description:
      'Sold as a pair because cushions look better in twos. Washed linen in clay and oat, envelope back, no zip to fail.',
    image: 'photo-1611490135455-3a02bb9eb653',
  },

  // --------------------------------------------------------------- curtains
  {
    slug: 'sheer-voile-panel',
    name: 'Sheer Voile Panel',
    category: 'curtains',
    price: 480,
    stock: 28,
    material: 'Polyester voile, 300 cm drop',
    sizes: '140 × 300 cm, per panel',
    care: 'Machine wash at 30°, hang wet',
    summary: 'Light through the room without the street looking back in.',
    description:
      'A dense voile that softens daylight and keeps the room private in the evening. Sold per panel, with a slot top that takes a 3 cm rod.',
    image: 'photo-1473252812967-d565c3607e28',
  },
  {
    slug: 'blackout-bedroom-panel',
    name: 'Blackout Bedroom Panel',
    category: 'curtains',
    price: 690,
    featured: 1,
    stock: 17,
    material: 'Triple-weave blackout cotton',
    sizes: '140 × 260 cm, per panel',
    care: 'Machine wash at 30°, hang to dry',
    summary: 'For the bedroom that faces the morning sun.',
    description:
      'A triple-weave fabric that blocks the light without a plastic lining that peels after two summers. Pencil pleat heading, hooks included.',
    image: 'photo-1577955107081-92c3197fb6cb',
  },
  {
    slug: 'linen-blend-drape',
    name: 'Linen Blend Drape',
    category: 'curtains',
    price: 820,
    stock: 12,
    material: 'Linen-cotton blend, unlined',
    sizes: '140 × 280 cm, per panel',
    care: 'Dry clean recommended',
    summary: 'A soft linen fall, unlined, for a sitting room that wants light.',
    description:
      'Linen and cotton in a loose weave that hangs in soft folds rather than stiff pleats. Unlined, so it filters rather than blocks.',
    image: 'photo-1697896254034-393521f6fd6f',
  },
  {
    slug: 'terra-lined-drape',
    name: 'Terra Lined Drape',
    category: 'curtains',
    price: 940,
    stock: 10,
    material: 'Cotton face, cotton lining',
    sizes: '140 × 280 cm, per panel',
    care: 'Dry clean only',
    summary: 'Warm terracotta, fully lined, with weight in the hem.',
    description:
      'A lined drape with a weighted hem so it falls straight and stays straight. The lining protects the colour from the sun, which is what fades an unlined curtain first.',
    image: 'photo-1637964034233-b9b1d3619535',
  },

  // ----------------------------------------------------------------- sofas
  {
    slug: 'zahra-three-seat-sofa',
    name: 'Zahra Three-Seat Sofa',
    category: 'sofas',
    price: 12900,
    featured: 1,
    stock: 4,
    material: 'Beech frame, cotton-linen upholstery, foam and fibre seats',
    sizes: '220 × 92 × 82 cm',
    care: 'Vacuum weekly, covers removable and dry clean',
    summary: 'A deep three-seater in forest green, with removable covers.',
    description:
      'A beech frame, webbed seat platform and foam-and-fibre cushions that can be turned. The covers come off, which matters in a house with children. Seats three comfortably, four when it has to.',
    image: 'photo-1590251024078-8a6d9f90b02d',
  },
  {
    slug: 'olive-velvet-loveseat',
    name: 'Olive Velvet Loveseat',
    category: 'sofas',
    price: 8400,
    stock: 6,
    material: 'Beech frame, cotton velvet',
    sizes: '160 × 88 × 80 cm',
    care: 'Brush the pile, dry clean covers',
    summary: 'Two seats, olive velvet, tapered oak legs.',
    description:
      'A small sofa for a corner or the end of a bedroom. Cotton velvet rather than polyester, so it has depth in the light and does not shine.',
    image: 'photo-1623353283172-2518d7e6f5ab',
  },
  {
    slug: 'hana-accent-chair',
    name: 'Hana Accent Chair',
    category: 'sofas',
    price: 4600,
    badge: 'New',
    stock: 8,
    material: 'Beech frame, woven cotton',
    sizes: '78 × 80 × 84 cm',
    care: 'Spot clean, keep out of direct sun',
    summary: 'One good chair, in a colour that earns its corner.',
    description:
      'A compact armchair with a high back and a seat deep enough to read in. Woven cotton in a blue that works against cream walls.',
    image: 'photo-1650300636679-b3310a41638d',
  },
  {
    slug: 'cedar-modular-sofa',
    name: 'Cedar Modular Sofa',
    category: 'sofas',
    price: 15500,
    compare_at: 17400,
    stock: 3,
    material: 'Pine frame, performance weave, pocket springs',
    sizes: '270 × 95 × 80 cm, three modules',
    care: 'Vacuum weekly, covers removable',
    summary: 'Three modules that can be rearranged, or split into two rooms.',
    description:
      'Built as three separate modules on a shared base, so it can be an L, a straight run, or two sofas after a move. Pocket-spring seats, which is why it does not flatten after a year.',
    image: 'photo-1665522557933-03af6066fb7d',
  },

  // ------------------------------------------------------------------ rugs
  {
    slug: 'khan-wool-rug',
    name: 'Khan Wool Rug',
    category: 'rugs',
    price: 3200,
    featured: 1,
    stock: 7,
    material: 'Hand-knotted wool, cotton warp',
    sizes: '120 × 180 cm, 160 × 230 cm',
    care: 'Professional clean, rotate twice a year',
    summary: 'Hand-knotted wool in deep red and indigo, made to be walked on.',
    description:
      'Knotted by hand on a cotton warp, which is why the pattern has small irregularities. Wool pile that takes a beating and still looks better in five years than it did on day one.',
    image: 'photo-1546550879-3b71f2427ae0',
  },
  {
    slug: 'oasis-flatweave-rug',
    name: 'Oasis Flatweave Rug',
    category: 'rugs',
    price: 2450,
    stock: 11,
    material: 'Flatweave cotton, reversible',
    sizes: '120 × 180 cm, 160 × 230 cm',
    care: 'Machine wash cold on a gentle cycle, line dry',
    summary: 'Reversible cotton flatweave, light enough to wash.',
    description:
      'A flat cotton weave with fringed ends, reversible so it wears evenly. Thin enough to sit under a door and to go in a machine when the season changes.',
    image: 'photo-1594040226829-7f251ab46d80',
  },
  {
    slug: 'delta-handknotted-rug',
    name: 'Delta Hand-Knotted Rug',
    category: 'rugs',
    price: 5800,
    stock: 4,
    material: 'Hand-knotted wool, 120 knots per inch',
    sizes: '160 × 230 cm, 200 × 300 cm',
    care: 'Professional clean only',
    summary: 'A dense medallion rug for a sitting room that gets used.',
    description:
      'A traditional medallion in madder red, knotted at 120 knots per inch, so the pattern holds its edge instead of blurring. Heavy enough that it stays flat without a pad.',
    image: 'photo-1652634213812-f0deeb1de78e',
  },
  {
    slug: 'sahara-jute-rug',
    name: 'Sahara Jute Rug',
    category: 'rugs',
    price: 1950,
    badge: 'New',
    stock: 13,
    material: 'Hand-woven jute',
    sizes: '120 × 180 cm, 160 × 230 cm',
    care: 'Vacuum, spot clean, do not soak',
    summary: 'Natural jute, plain weave, for a room that wants texture.',
    description:
      'Hand-woven jute in its natural undyed colour, with a plain weave that reads as texture rather than pattern. Best in a room without a lot of bare feet.',
    image: 'photo-1603913996638-c01100417b4a',
  },

  // ----------------------------------------------------------- table linen
  {
    slug: 'gingham-tablecloth',
    name: 'Gingham Tablecloth',
    category: 'table-linen',
    price: 420,
    featured: 1,
    stock: 25,
    material: 'Cotton gingham, yarn dyed',
    sizes: '150 × 220 cm, 150 × 300 cm',
    care: 'Machine wash at 40°, iron while damp',
    summary: 'Yarn-dyed checks that survive a Friday lunch.',
    description:
      'Yarn dyed rather than printed, so the checks stay crisp after washing. Cut with a generous overhang for a table that seats six to eight.',
    image: 'photo-1647507146394-ea471abc800d',
  },
  {
    slug: 'linen-table-runner',
    name: 'Linen Table Runner',
    category: 'table-linen',
    price: 260,
    stock: 30,
    material: 'Washed linen',
    sizes: '45 × 200 cm',
    care: 'Machine wash at 30°, line dry',
    summary: 'A washed linen runner in warm stripe, no ironing needed.',
    description:
      'A long runner in washed linen that sits flat on its own. The stripe runs the length of the table rather than across it, which keeps a long table looking longer.',
    image: 'photo-1698576555942-6cb9d897c93e',
  },
  {
    slug: 'cotton-napkin-set',
    name: 'Cotton Napkin Set of Four',
    category: 'table-linen',
    price: 190,
    stock: 44,
    material: 'Cotton twill',
    sizes: '45 × 45 cm, set of four',
    care: 'Machine wash at 40°, iron on medium',
    summary: 'Four napkins in a cotton twill that irons flat.',
    description:
      'Hemmed on four sides in a cotton twill heavy enough to hold a fold. Sold in fours, in off-white, clay and olive.',
    image: 'photo-1764874299343-e55d7af327cd',
  },
  {
    slug: 'damask-tablecloth',
    name: 'Damask Tablecloth',
    category: 'table-linen',
    price: 560,
    compare_at: 640,
    stock: 15,
    material: 'Cotton damask, jacquard woven',
    sizes: '150 × 220 cm, 150 × 300 cm',
    care: 'Machine wash at 40°, iron on medium',
    summary: 'A quiet jacquard for the table you set for guests.',
    description:
      'A tone-on-tone damask woven on a jacquard loom, so the pattern is in the cloth rather than printed on it. Comes up crisp with a hot iron.',
    image: 'photo-1544576623-d817a825bc64',
  },
];

// The photographs used above, by role. scripts/fetch-images.js turns these
// into the webp files the site loads.
export const heroImages = {
  home: 'photo-1674475760738-8c7af859f821',
  about: 'photo-1509644851169-2acc08aa25b5',
  shop: 'photo-1655992108235-b9bbf5bb18cc',
};
