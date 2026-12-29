/* Garden Solutions concept: catalog data
 *
 * Prices, sizes and pack counts: 2027 order form (PDF, Dec 2026 upload, plus the Excel form's other tabs).
 * Weekly stock: the public "Current Availability" Google Sheet, copied by hand on Dec 29, 2026.
 * This is a snapshot for a demo. A production build would sync from the sheet or an inventory system.
 *
 * Week index 0 = week of Dec 28, 2026. From index 1 on, the index equals the ship week number.
 */
(function () {
  const SITE = 'https://gardensolutionsplants.com/';
  const UP = SITE + 'wp-content/uploads/';
  const BR = SITE + 'brands/';

  const seg = (from, to, qty) => (qty ? [[from, to, qty]] : []);
  // Tray options. stock is a list of [firstWeek, lastWeek, pieces]; null means "not on the sheet".
  const pot = (size, count, price, qty, from = 7) => ({ fmt: 'retail', size, count, price, stock: seg(from, 26, qty) });
  const lc = (size, count, price, qty) => pot(size, count, price, qty, 9);
  const plug = (count, price, qty, from = 0) => ({
    fmt: 'liner', size: count + '-cell', count, price, stock: qty === null ? null : seg(from, 26, qty),
  });
  const plugYear = (count, price, early, later, tags = true) => ({
    fmt: 'liner', size: count + '-cell', count, price, tags, stock: [[0, 2, early], [3, 35, later]],
  });

  const plants = [];
  const add = (brand, type, page, img, name, options, extra = {}) =>
    plants.push({ id: page.replace(/\/$/, '').split('/').pop() + (extra.key || ''), brand, type, page: BR + page, img: encodeURI(UP + img), name, options, ...extra });

  const N = { isNew: true };
  const CC = 'Chick Charms', LC = 'Living Canvas', FF = 'Feathered Friends', SS = 'SunSparkler', SU = 'SuperSparkler', TT = 'Tight & Tidy';
  const HENS = 'Hens and chicks', SED = 'Sedum', AJ = 'Ajuga', TEN = 'Tender succulents';

  /* Tight & Tidy sedums */
  [
    ['Blue Angelina', 'blue-angelina-garsol4ppaf', '2025/11/Tight-Tidy-Blue-Angelina-768x576.jpg', 1134, [2808, 2808], [3876, 16240]],
    ['Green Angelina', 'green-angelina-garsol5ppaf', '2025/11/Tight-Tidy-Green-Angelina-768x576.jpg', 990, [2808, 7488], [3876, 15396]],
    ['Pink Angelina', 'pink-angelina-garsol3ppaf', '2025/11/Tight-Tidy-Pink-Angelina-768x576.jpg', 1944, [2808, 11376], [3876, 17556]],
    ['Red Angelina', 'red-angelina-garsol2-ppaf', '2025/06/SunSparkler-Sedum-Red-Angelina-GarSol2-ppaf-768x1024.jpg', 1656, [2808, 4320], [3876, 16980]],
    ['Yellow Angelina', 'yellow-angelina-angelinas-teacup-pp32344', '2025/11/Tight-Tidy-Yellow-Angelina-768x576.jpg', 1206, [2808, 1368], [3876, 3876]],
  ].forEach(([n, p, i, q, a, b]) =>
    add(TT, SED, 'tight-tidy-sedums/tight-tidy-sedum-' + p + '/', i, n,
      [pot('3½″', 18, 3.25, q), plugYear(72, 1.39, a[0], a[1]), plugYear(144, 0.79, b[0], b[1], false)], N));

  /* Chick Charms: new and retail-ready collections */
  add(CC, HENS, 'sunsparkler-sedums-2/black-label/', '2026/06/Chick-Charms-Black-Label-3-768x576.jpg', 'Black Label Collection', [pot('3½″', 18, 3.55, 3564)], N);
  [
    ['Candy Crisp', 'candy-crisp', '2026/07/Candy-Crisp-768x383.jpg', 460],
    ['Carrot Cake', 'carrot-cake', '2026/07/Carrot-Cake-768x401.jpg', 510],
    ['Coconut Cream', 'coconut-cream', '2026/07/Coconut-Cream-768x445.jpg', 860],
    ['Pumpkin Pie', 'pumpkin-pie', '2026/07/Pumpkin-Pie-768x470.jpg', 260],
    ['Strawberry Shortcake', 'strawberry-shortcake', '2026/07/trawberry-Shortcake-768x468.jpg', 750],
  ].forEach(([n, p, i, q]) => add(CC, HENS, 'chick-charms/' + p + '/', i, n, [pot('4¼″', 10, 4.5, q)], N));

  const c = (n, p, i, o, x) => add(CC, HENS, (p.includes('/') ? '' : 'chick-charms/') + p + '/', i, n, o, x);
  c('Gold Nugget', 'gold-nugget', '2020/04/CC-Gold-Nugget4-768x532.jpg', [pot('2½″', 32, 3.1, 5536), plug(72, 1.95, 21960)]);
  c('Gold Rush', 'gold-rush', '2021/09/Chick-Charms®-Gold-Rush-ppaf-1-768x532.jpg', [pot('2½″', 32, 3.1, 2816), plug(72, 1.95, 12456)]);
  c('Lotus Blossom', 'lotus-blossom', '2021/09/Chick-Charms®-Lotus-Blossom-ppaf-5-768x768.jpg', [pot('2½″', 32, 3.45, 2816)]);
  c('Lotus Blossom & Gold Nugget', 'lotus-blossom-gold-nugget', '2025/09/Chick-Charms-combo-tray-2-2-768x576.jpg', [pot('3½″', 18, 3.41, 6390)]);
  c('AppleTeaser', 'appleteaser', '2023/01/AppleTeaser-ppaf-768x576.jpg', [pot('3½″', 18, 3.1, 0), plug(72, 1.95, 8424)]);
  [
    ['Berries & Cream', 'trio-berries-cream', 'TRIO-Berries-_-Cream-7-768x440.jpg', 972],
    ['Candied Campfire', 'trio-candied-campfire', 'TRIO-Candied-Campfire-4-768x421.jpg', 4194],
    ['Cherry Cordial', 'trio-cherry-cordial', 'TRIO-Cherry-Cordial-768x395.jpg', 3618],
    ['Honeycrisp Twist', 'trio-honeycrisp-twist', 'TRIO-Honeycrisp-Twist-1-768x430.jpg', 4500],
    ['Mint & Marmalade', 'trio-mint-marmalade', 'TRIO-Mint-Marmalade-TM-1-768x429.jpg', 1692],
    ['Pot of Gold', 'trio-pot-of-gold', 'TRIO-Pot-of-Gold-2-768x412.jpg', 2646],
    ['Raspberry Rush', 'trio-raspberry-rush', 'TRIO-Raspberry-Rush-2-768x427.jpg', 3006],
    ['Strawberry Sunrise', 'trio-strawberry-sunrise', 'TRIO-Strawberry-Sunrise-2-768x417.jpg', 2862],
    ['Sugar & Spice', 'trio-sugar-spice', 'Sugar-Spice-1-1000x550.jpg', 1116],
  ].forEach(([n, p, i, q]) => c('Trio: ' + n, 'chick-charms-' + p, '2023/08/Chick-Charms®-' + i, [pot('3½″', 18, 3.65, q)]));
  [
    ['Candy Carnival', 'candy-carnival', 'Candy-Carnival™-1-768x430.jpg', 1584, 3.31],
    ['Citrus Shock', 'citrus-shock', 'Citrus-Shock™-1-768x463.jpg', 3496, 3.31],
    ['Cobbler Crush', 'cobbler-crush', 'Cobbler-Crush™-1-768x441.jpg', 1368, 3.31],
    ['Macaroon Marvel', 'macaroon-marvel', 'Macaroon-Marvel-768x448.jpg', 1062, 3.31],
    ['Parfait Perfection', 'parfait-perfection', 'Parfait-Perfection-2-768x450.jpg', 828, 3.31],
    ['Toffee Truffle', 'toffee-truffle', 'Toffee-Truffle™-1-768x411.jpg', 1134, 3.31],
    ['Collectors Choice (Chick Charms)', 'growers-choice', 'Growers-Choice-2-768x386.jpg', 4356, 3.68],
  ].forEach(([n, p, i, q, pr]) => c(n, 'living-canvas/chick-charms-' + p, '2023/08/Chick-Charms®-' + i, [pot('3½″', 18, pr, q)]));
  c('Mixed Round (Chick Charms)', 'living-canvas/chick-charm-mixed-round', '2023/08/8-Inch-Bulb-Pan-500x500.jpg', [pot('8″ bowl', 3, 10.95, 2172)]);
  c('Mixed Oval (Chick Charms)', 'living-canvas/chick-charm-mixed-oval', '2023/08/Chick-Charms-OVAL2-768x1075.jpg', [pot('11″ oval', 4, 11.95, 2029)]);

  /* Chick Charms: single varieties sold as liners */
  [
    ['Appletini', 'appletini', '2020/04/CC-Appletini5-768x532.jpg', 1.35, 8064],
    ['Berry Blues', 'berry-blues', '2020/04/CC-Berry-Blues2-768x532.jpg', 1.35, 16528],
    ['Butterscotch Baby', 'butterscotch-baby', '2020/04/CC-Butterscotch-Baby3-768x532.jpg', 1.35, 0],
    ['Cherries Jubilee', 'cherries-jubilee', '2021/09/Chick-Charms®-Cherries-Jubilee-3-768x532.jpg', 1.35, 7056],
    ['Chocolate Kiss', 'chocolate-kiss', '2020/04/CC-Chocolate-Kiss-768x532.jpg', 1.35, 8784],
    ['Cosmic Candy', 'cosmic-candy', '2020/04/CC-Cosmic-Candy2-768x532.jpg', 1.35, 9648],
    ['Cranberry Cocktail', 'cranberry-cocktail', '2020/04/CC-Cranberry-Cocktail2-768x532.jpg', 1.35, 5544],
    ['Gold Crown', 'gold-crown-ppaf', '2022/09/Gold-Crown-ppaf-768x521.jpg', 1.35, 9936],
    ['Gold Dust', 'gold-dust-ppaf', '2023/06/Gold-Dust-Summer-Color-768x549.png', 1.95, 7128],
    ['Grape Galaxy', 'grape-galaxy', '2020/07/CC-Grape-Galaxy-1-768x532.jpg', 1.35, 2592],
    ['Mint Marvel', 'mint-marvel', '2020/04/CC-Mint-Marvel3-768x532.jpg', 1.35, 7128],
    ['Pineapple Paradise', 'pineapple-paradise', '2020/07/CC-Pineapple-Paradise-768x532.jpg', 1.35, 0],
    ['Powdered Pastry', 'powdered-pastry-ppaf', '2022/09/Powdered-Pastry-ppaf-768x521.jpg', 1.35, 1944],
    ['Sugar Shimmer', 'sugar-shimmer', '2020/04/CC-Sugar-Shimmer2-768x532.jpg', 1.35, 1368],
  ].forEach(([n, p, i, pr, q]) => c(n, p, i, [plug(72, pr, q)]));

  /* Chick Charms GIANTS and Charmlettes */
  [
    ['Copper Canyon', 'copper-canyon', '2021/09/Chick-Charms®-Copper-Canyon-ppaf-1-768x532.jpg', 704, 310, 1624],
    ['Emerald Explosion', 'emerald-explosion', '2021/09/Chick-Charms®-Emerald-Explosion-ppaf-768x549.jpg', 0, 220, 1438],
    ['Glacier Blue', 'glacier-blue', '2022/09/Glacier-Blue-ppaf-1-768x521.jpg', 512, 920, 1641],
    ['Gold Mine', 'gold-mine', '2021/09/Chick-Charms®-Gold-Mine-ppaf-768x532.jpg', 1824, 2830, 0],
    ['Maroon Mountain', 'maroon-mountain', '2021/09/Chick-Charms®-Maroon-Mountain-ppaf-768x532.jpg', 672, 880, 772],
    ['Pink Sapphire', 'pink-sapphire', '2021/09/Chick-Charms®-Pink-Sapphire-ppaf-768x532.jpg', 0, 790, 1578],
    ['Steel Appeal', 'steel-appeal', '2021/09/Chick-Charms®-Steel-Appeal-ppaf-768x532.jpg', 0, 720, 953],
  ].forEach(([n, p, i, a, b, l]) => c('Giant ' + n, 'chick-charms/chick-charms-giants/' + p + '-ppaf', i,
    [pot('2½″', 32, 3.05, a), pot('4¼″', 10, 4.95, b), plug(50, 2.12, l)]));
  c('Giants Mixed Tray', 'chick-charms-giants-2-5-mix', '2023/08/Chick-Charms®-GIANTS-Mixed-32-pack-4-768x401.jpg', [pot('2½″', 32, 3.05, 2208)]);
  c('Charmlettes: Playground Pals', 'chick-charmlettes-playground-pals', '2023/05/Chick-Charmlettes®-Playground-Pals-768x414.png', [pot('2″', 32, 2.39, 2208)]);
  c('Charmlettes: Fieldtrip Friends', 'chick-charmlettes-fieldtrip-friends', '2023/05/Chick-Charmlettes®-Fieldtrip-Friends-2-768x432.png', [pot('2″', 32, 2.39, 1728)]);

  /* Living Canvas tender succulents */
  const l = (n, p, i, o, x) => add(LC, TEN, 'living-canvas/' + p + '/', i, n, [o], x);
  l('String of Pearls', 'string-of-pearls', '2026/06/String-of-Pearls-2inch-768x576.jpg', lc('2″', 32, 1.79, 1600), N);
  l('Sedum Tokyo Sun', 'tokyo-sun', '2026/06/Tokyo-Sun-2-768x576.jpg', lc('2″', 32, 1.79, 1888), N);
  l('Echeveria Sea Foam', 'echeveria-seafoam-ppaf', '2026/06/Echeveria-Seafoam-768x576.jpg', lc('3½″', 18, 3.85, 2286), N);
  l('Sinocrassula Pink Pearls', 'sinocrassula-pink-pearls-ppaf', '2026/06/Sinocrassula-Pink-Pearls-3-768x575.jpg', lc('3½″', 18, 3.85, 1206), N);
  l('Sunlight & Highlights', 'sunlight-highlights', '2026/06/Living-Canvas-Sunlight-Highlights-768x576.jpg', lc('3½″', 18, 3.5, 3978), N);
  l('Trio: Beachside Boost', 'beachside-boost', '2026/06/Living-Canvas-Beachside-Boost-768x576.jpg', lc('3½″', 18, 3.95, 0), N);
  l('Trio: Cabana Coast', 'cabana-coast', '2026/06/Living-Canvas-Cabana-Coast-768x463.jpg', lc('3½″', 18, 3.95, 918), N);
  l('Trio: Ocean Oasis', 'ocean-oasis', '2026/06/Living-Canvas-Ocean-Oasis-768x474.jpg', lc('3½″', 18, 3.95, 648), N);
  l('Trio: Hawaiian Haven', 'hawaiian-heaven', '2026/06/Living-Canvas-Hawaiian-Haven-768x576.jpg', lc('3½″', 18, 3.95, 1296), N);
  l('Trio: Summer Sunlight', 'summer-sunlight', '2026/06/Living-Canvas-Summer-Sunlight-768x576.jpg', lc('3½″', 18, 3.95, 1692), N);
  l('Crassula Coastal Coral', 'crassula-coastal-coral-ppaf', '2023/08/Crassula-Coastal-Coral-1-500x500.jpg', lc('3½″', 18, 3.65, 0));
  l('Peperomia SurfSide', 'peperomia-surfside-ppaf', '2023/08/Peperomia-SurfSide-1-500x500.jpg', lc('3½″', 18, 3.65, 1350));
  l('Bonfires & Beaches', 'bonfires-beaches', '2020/09/LC_BonfiresBeaches-1-768x478.jpg', lc('2″', 32, 1.79, 7840));
  l('Flip Flops & Fireflies', 'flip-flops-fireflies', '2020/09/LC_FlipFlopsFireflies-1-768x411.jpg', lc('2″', 32, 1.79, 7264));
  l('Porch Swings & Popsicles', 'porch-swings-popsicles', '2020/09/LC_PorchSwingPopsicles-1-768x394.jpg', lc('2″', 32, 1.79, 6720));
  l('Sunshine & Citrus', 'sunshine-citrus', '2020/09/LC_SunShineCitrus-1-768x456.jpg', lc('2″', 32, 1.79, 9504));
  l('Collectors Choice Mix, 2″', 'growers-choice-mix', '2020/09/LC_GrowersChoice-768x456.jpg', lc('2″', 32, 1.99, 16128));
  l('Collectors Choice Mix, 3½″', 'growers-choice-mix-2', '2020/09/LC_GrowersChoiceMix-768x404.jpg', lc('3½″', 18, 2.88, 9666));
  l('Beaches & Boardwalks', 'beaches-boardwalks', '2020/09/LC_BeachesBoardwalks-768x377.jpg', lc('3½″', 18, 2.68, 8136));
  l('Palm Trees & Paradise', 'palm-trees-paradise', '2023/01/Living-Canvas-Palm-Trees-Paradise-768x512.jpg', lc('3½″', 18, 2.68, 9666));
  l('Sailboats & Surfboards', 'sailboats-surfboards', '2020/09/LC_SailboatsSurfboards-768x437.jpg', lc('3½″', 18, 2.68, 7056));
  l('Tikis & Tropics', 'tikis-tropics', '2020/09/LC_TikisTropics-768x401.jpg', lc('3½″', 18, 2.68, 7362));
  l('Backyard Bonfire', 'backyard-bonfire', '2020/09/LC_BackyardBonfire-768x330.jpg', lc('4¼″', 10, 4.72, 9830));
  l('Lakeside Lemonade', 'lakeside-lemonade', '2023/01/Living-Canvas-Lakeside-Lemonade-768x512.jpg', lc('4¼″', 10, 4.72, 9100));
  l('Poolside Perfection', 'poolside-perfection', '2023/06/Living-Canvas-Poolside-Perfection-1-768x387.png', lc('4¼″', 10, 4.72, 9250));
  l('Seaside Suntan', 'seaside-suntan', '2020/09/LC_SeasideSuntan-768x306.jpg', lc('4¼″', 10, 4.72, 10150));
  l('Sunkissed Bliss', 'sunkissed-bliss', '2023/06/Living-Canvas-Sunkissed-Bliss-768x427.png', lc('4¼″', 10, 4.72, 8780));
  l('Tahiti Tropics', 'tahiti-tropics', '2023/06/Living-Canvas-Tahiti-Tropics-768x380.png', lc('4¼″', 10, 4.72, 7160));
  l('Mixed Round (Living Canvas)', 'mixed-round', '2023/06/8-inch-Rounds-768x455.jpg', lc('8″ bowl', 3, 11.95, 7737));
  l('Mixed Oval (Living Canvas)', 'mixed-oval', '2023/06/11-inch-Ovals-Updated-768x512.jpg', lc('11″ oval', 4, 12.95, 8108));

  /* SuperSparkler and SunSparkler sedums */
  add(SU, SED, 'sunsparkler-sedums-2/blue-ox-ppaf2/', '2025/12/SuperSparkler™-Blue-Ox-ppaf-7-26-25-768x576.jpg', 'Blue Ox', [pot('4¼″', 10, 3.95, 720, 11), plug(72, 1.59, 4000, 11)], N);
  [
    ['Bombshell Blast', 'bombshell-blast', '2023/08/Bombshell-Blast-Mixed-Tray-768x768.jpg', 3734],
    ['Crackling Campfire', 'crackling-campfire', '2023/08/Crackling-Campfire-Mixed-Tray-768x768.jpg', 3726],
    ['Solar Flare', 'solar-flare', '2023/08/Solar-Flare-Mixed-Tray-500x500.jpg', 3780],
    ['Summer Sparkler', 'summer-sparkler', '2023/08/Summer-Sparkler-Main.jpg', 4860],
  ].forEach(([n, p, i, q]) => add(SS, SED, 'feathered-friends/sunsparkler-' + p + '/', i, n + ' Mix', [pot('3½″', 18, 2.96, q)]));
  [
    ["Angelina's Teacup", 'angelinas-teacup-ppaf', '2020/04/SunS-Angelina-Teacup1-768x532.jpg', 1.35, 6840],
    ['Cherry Flare', 'cherry-flare', '2026/06/SunSparkler-Cherry-Flare-768x576.jpg', 1.35, 4896, 0, N],
    ['Cosmic Comet', 'cosmic-comet-ppaf', '2022/09/SunSparkler-Cosmic-Comet-ppaf-768x549.jpg', 1.35, 3528],
    ['Dazzleberry', 'dazzleberry-pp22457', '2020/03/SunS-Dazzleberry2-768x532.jpg', 1.35, 3096],
    ['Dazzling Dynamite', 'dazzling-dynamite-ppaf', '2022/09/SunSparkler-Dazzling-Dynamite-768x576.jpg', 1.61, 5030, 1],
    ['Dream Dazzler', 'dream-dazzler-ppaf', '2020/03/SunS-Dream-Dazzler-768x532.jpg', 1.61, 21672],
    ['Firecracker', 'firecracker-pp26595', '2020/03/SunS-Firecracker3-768x532.jpg', 1.35, 8064],
    ['Jade Tuffet', 'jade-tuffet-pp28090', '2020/03/SunS-Jade-Tuffet2-768x532.jpg', 1.35, 3312],
    ['Lime Twister', 'lime-twister-pp26895', '2020/03/SunS-Lime-Twister4-768x532.jpg', 1.35, 8064],
    ['Lime Zinger', 'lime-zinger-pp24632', '2020/03/SunS-Lime-Zinger3-768x1109.jpg', 1.35, 3096],
    ['Neon Nova', 'neon-nova-ppaf', '2025/06/SunSparkler-Sedum-Neon-Nova-4-1-768x1024.jpg', 1.61, 9288],
    ['Plum Dazzled', 'plum-dazzled-pp30348', '2020/03/SunS-Plum-Dazzled2-768x532.jpg', 1.35, 1080],
    ['Sapphire Tuffet', 'sapphire-tuffet-ppaf', '2023/05/SunSparkler®-Sedum-Sapphire-Tuffet-on-7-4-22-768x576.png', 1.35, 10728, 1],
    ['Wildfire', 'wildfire-pp28621', '2020/03/SunS-Wildfire-768x532.jpg', 1.35, 9288],
  ].forEach(([n, p, i, pr, q, from = 0, x]) => add(SS, SED, 'sunsparkler-sedums-2/' + p + '/', i, n, [plug(72, pr, q, from)], x));

  /* Feathered Friends ajugas */
  [
    ['Cordial Canary', 'cordial-canary-ppaf', '2020/04/FF-Cordial-Canary-500x498.jpg', 954, 7200],
    ['Fancy Finch', 'fancy-finch-ppaf', '2020/04/FF-Fancy-Finch1-500x498.jpg', 450, 4176],
    ['Fierce Falcon', 'fierce-falcon-ppaf', '2020/04/FF-Fierce-Falcon-ppaf1-768x532.jpg', 972, 2016],
    ['Flashy Flamingo', 'fancy-flamingo', '2023/08/Feathered-Friends-Flashy-Flamingo-2-500x500.jpg', 972, 0],
    ['Noble Nightingale', 'noble-nightingale-ppaf', '2020/05/FF-Noble-Nightingale1-768x532.jpg', 792, 2160],
    ['Parrot Paradise', 'parrot-paradise-ppaf', '2020/04/FF-Parrot-Paradise-ppaf1-500x498.jpg', 882, 4392],
    ['Petite Parakeet', 'petite-parakeet-ppaf', '2020/04/FF-Petite-Parakeet-ppaf3-768x532.jpg', 306, 3672],
    ['Pink Pelican', 'pink-pelican-ppaf', '2024/08/Pink-Pelican-500x500.jpg', 738, 2736],
    ['Pleasant Pheasant', 'pleasant-pheasant-ppaf', '2020/04/NEW-Feathered-Friends™-Ajuga-Pleasant-Pheasant-3-500x500.jpg', 576, 3744],
    ['Raspberry Wren', 'raspberry-wren-ppaf', '2025/06/Feathered-Friends-Raspberry-Wren-ppaf-2-768x1024.jpg', 1386, 1944],
    ['Rosy Robin', 'rosy-robin-ppaf', '2024/08/Rosy-Robin-500x500.jpg', 558, 2808],
    ['Tropical Toucan', 'tropical-toucan-ppaf', '2020/04/FF-Tropical-Toucan-ppaf1-500x498.jpg', 558, null],
  ].forEach(([n, p, i, q, k]) => add(FF, AJ, 'feathered-friends/' + p + '/', i, n, [pot('3½″', 18, 2.99, q), plug(72, 1.56, k)]));

  /* Curated half wood racks. count = pieces, trays = trays on the rack (from the availability sheet). */
  const rack = (key, name, img, count, trays, price, hasLC, from, to, blurb) => plants.push({
    id: 'rack-' + key, brand: 'Wood racks', type: 'Mixed rack', name, img: encodeURI(UP + img), blurb, hasLC,
    page: SITE + 'availability-2/', isUpdated: key !== 'fall',
    options: [{ fmt: 'rack', size: 'Half wood rack', count, trays, rackPrice: price, stock: from === null ? [] : [[from, to, Infinity]] }],
  });
  rack('chick-charms', 'Chick Charms Rack', '2023/08/Chick-Charms®-Growers-Choice-2-768x386.jpg', 542, 41, 2236.6, false, 9, 26, 'Every Chick Charms line on one rack, with Giants and Charmlettes.');
  rack('living-canvas', 'Living Canvas Rack', '2020/09/LC_GrowersChoiceMix-768x404.jpg', 598, 43, 2208.82, true, 9, 26, 'All tender succulents, in a spread of sizes and combinations.');
  rack('retail-recipes', 'Retail Recipes Rack', '2025/09/Chick-Charms-combo-tray-2-2-768x576.jpg', 542, 42, 2282.02, true, 9, 26, 'Chick Charms and Living Canvas top sellers together.');
  rack('summer-sampler', 'Summer Sampler Rack', '2023/08/Bombshell-Blast-Mixed-Tray-768x768.jpg', 702, 41, 2324.34, true, 9, 26, 'Four brands on one rack, from hens and chicks to ajuga.');
  rack('fall', 'Fall Rack', '2021/09/Chick-Charms®-Gold-Rush-ppaf-1-768x532.jpg', 216, 16, 830, false, null, null, 'Fall and winter color to sit beside mums and pumpkins. Ships weeks 32 to 41.');

  // Flatten tray options into orderable SKUs.
  const skus = {};
  plants.forEach((p) => p.options.forEach((o, i) => {
    o.id = p.id + '~' + i;
    o.plant = p;
    o.trays = o.trays || 1;
    o.trayPrice = o.rackPrice || Math.round(o.price * o.count * 100) / 100;
    o.isLC = p.brand === LC || !!p.hasLC;
    skus[o.id] = o;
  }));

  window.GS = {
    plants, skus, snapshot: 'December 29, 2026',
    brands: [CC, LC, SS, SU, TT, FF, 'Wood racks'],
    types: [HENS, SED, TEN, AJ, 'Mixed rack'],
    grow: {
      [HENS]: 'Full sun, drought tolerant, zones 3 to 8',
      [SED]: 'Full sun, hardy perennial, from zone 3',
      [AJ]: 'Full to partial sun, about 4″ tall with an 18″ spread',
      [TEN]: 'Full sun, grown as an annual',
      'Mixed rack': 'Arrives on a wood rack, with color tags',
    },
  };
})();
