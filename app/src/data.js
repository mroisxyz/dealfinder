// hello batch orders slot — Black Friday and Cyber Monday prices checked by hand.
// SOURCE OF TRUTH: the supplied research list for this bounty, checked one time.
// Every figure below is USD. Percentages are never hand-written: deal.js derives them.
export const CHECK_TIME = '2026-11-27 18:10 UTC';
export const CHECK_DATE = '2026-11-27';

export const CATEGORIES = [
  'Audio', 'TVs', 'Home', 'Fashion', 'Gaming', 'Tech', 'Gift Cards'
];

export const STORES = ['Amazon', 'Best Buy', 'Walmart', 'PlayStation'];

export const DEALS = [
  {
    id: 'apple-airpods-4',
    product: 'Apple AirPods 4',
    store: 'Amazon',
    category: 'Audio',
    price: 69,
    usual: 129,
    url: 'https://www.amazon.com/s?k=apple+airpods+4',
    source: 'blackfriday.com',
    note: 'A real low for the base model. The ANC version costs more, so confirm which pair is in the cart.',
    conditions: [
      'Confirm the listing is the standard AirPods 4, not the ANC model.',
      'Price observed at check time; no coupon code was reported by the source.',
      'Stock and price can change after the check timestamp.'
    ],
    code: 'No code reported — discount was shown on the listing.',
    notablyLow: true,
    usualEstimated: false
  },
  {
    id: 'apple-airpods-pro-3',
    product: 'Apple AirPods Pro 3',
    store: 'Best Buy',
    category: 'Audio',
    price: 100,
    usual: 249,
    url: 'https://www.bestbuy.com/site/searchpage.jsp?st=apple+airpods+pro+3',
    source: '9to5toys',
    note: 'Very deep cut on the current Pro model. Check that the seller is Best Buy itself and not a marketplace reseller.',
    conditions: [
      'Make sure the page says AirPods Pro 3, not the older Pro 2.',
      'Sold-and-shipped by Best Buy is preferable to a third-party seller.',
      'Limit quantities and short stock windows are common on this item.'
    ],
    code: 'No code reported — sale price was listed directly.',
    notablyLow: true,
    usualEstimated: false
  },
  {
    id: 'best-buy-100-gift-card',
    product: 'Best Buy $100 Gift Card',
    store: 'Best Buy',
    category: 'Gift Cards',
    price: 60,
    usual: 100,
    url: 'https://www.bestbuy.com/site/searchpage.jsp?st=best+buy+gift+card+100',
    source: 'Best Buy corporate',
    note: 'A genuine 40% off face value, but the in-store-only restriction and per-household limits make it less flexible than it looks.',
    conditions: [
      'In-store only — this offer is not available online.',
      'Usually capped at a small number of cards per household.',
      'Gift cards do not earn rewards and cannot be used to buy other gift cards.'
    ],
    code: 'No code — in-store promotion.',
    notablyLow: false,
    usualEstimated: false
  },
  {
    id: 'nespresso-vertuo-pop',
    product: 'Nespresso Vertuo Pop',
    store: 'Walmart',
    category: 'Home',
    price: 59,
    usual: 119,
    url: 'https://www.walmart.com/search?q=nespresso+vertuo+pop',
    source: 'Economic Times',
    note: 'This machine goes on sale often, so it is not a rare low — but half off is still a fair price if you were already shopping.',
    conditions: [
      'Check whether the offer includes pods or is the machine only.',
      'Verify the seller on Walmart is Nespresso or Walmart.com.',
      'Color variants may be priced differently.'
    ],
    code: 'No code reported by the source.',
    notablyLow: true,
    usualEstimated: false
  },
  {
    id: 'dyson-v9-motorbar',
    product: 'Dyson V9 Motorbar Cordless Vacuum',
    store: 'Walmart',
    category: 'Home',
    price: 270,
    usual: 600,
    url: 'https://www.walmart.com/search?q=dyson+v9+motorbar+cordless+vacuum',
    source: 'Economic Times',
    note: 'A large dollar saving on a premium cordless stick vacuum. Check the box contents before celebrating.',
    conditions: [
      'Confirm the Motorbar cleaner head is included, not a stripped bundle.',
      'Walmart marketplace sellers vary — prefer Walmart.com as seller.',
      'A clogged or refurbished return may be listed at a similar price.'
    ],
    code: 'No code reported by the source.',
    notablyLow: true,
    usualEstimated: false
  },
  {
    id: 'michael-kors-leather-crossbody',
    product: 'Michael Kors Leather Crossbody',
    store: 'Walmart',
    category: 'Fashion',
    price: 65,
    usual: 278,
    url: 'https://www.walmart.com/search?q=michael+kors+leather+crossbody',
    source: 'Economic Times',
    note: 'The biggest percentage on the sheet, but fashion list prices are often inflated — treat the 76% as indicative, not a measured value.',
    conditions: [
      'Authenticity matters: buy from Walmart.com or an authorised seller.',
      'Colour and hardware options may not all carry the same price.',
      'Final-sale return rules may apply to discounted accessories.'
    ],
    code: 'No code reported by the source.',
    notablyLow: true,
    usualEstimated: false
  },
  {
    id: 'crock-pot-7qt-slow-cooker',
    product: 'Crock-Pot 7qt Manual Slow Cooker',
    store: 'Walmart',
    category: 'Home',
    price: 32,
    usual: 80,
    url: 'https://www.walmart.com/search?q=crock+pot+7+quart+manual+slow+cooker',
    source: 'Economic Times',
    note: 'Cheap and cheerful, and a routine holiday price for this size. Good value, not a once-a-year event.',
    conditions: [
      'This is the manual dial model, not a programmable one.',
      'Check the 7-quart capacity matches what you need.',
      'Low prices on small appliances attract marketplace resellers.'
    ],
    code: 'No code reported by the source.',
    notablyLow: true,
    usualEstimated: false
  },
  {
    id: 'hisense-65-4k-roku-tv',
    product: 'Hisense 65-inch 4K Roku TV H5R1',
    store: 'Walmart',
    category: 'TVs',
    price: 228,
    usual: 398,
    url: 'https://www.walmart.com/search?q=hisense+65+inch+4k+roku+tv+h5r1',
    source: 'Benzinga',
    note: 'A strong price per inch for a 65-inch Roku TV. Picture quality is budget-tier, so set expectations accordingly.',
    conditions: [
      'Confirm the exact model H5R1 — neighbouring models have different panels.',
      'Roku TV means the smart platform is built in; no external box needed.',
      'Delivery and old-TV haul-away fees may be extra.'
    ],
    code: 'No code reported by the source.',
    notablyLow: false,
    usualEstimated: false
  },
  {
    id: 'roborock-saros-20',
    product: 'Roborock Saros 20',
    store: 'Amazon',
    category: 'Home',
    price: 989,
    usual: 1599,
    url: 'https://www.amazon.com/s?k=roborock+saros+20',
    source: 'Gizmodo',
    note: 'Big absolute saving, but still a four-figure purchase. Compare with last year\'s flagship before committing.',
    conditions: [
      'Check that the dock and all accessories are included.',
      'Warranty coverage can differ by seller on Amazon.',
      'Price is for the listed configuration only.'
    ],
    code: 'Check the listing for an on-page coupon; none was reported by the source.',
    notablyLow: false,
    usualEstimated: false
  },
  {
    id: 'roborock-f25-steam-n',
    product: 'Roborock F25 Steam-N',
    store: 'Amazon',
    category: 'Home',
    price: 349,
    usual: 599,
    url: 'https://www.amazon.com/s?k=roborock+f25+steam-n',
    source: 'Gizmodo',
    note: 'A wet/dry vacuum with steam — check the regional model and plug type, since some variants are not made for US voltage.',
    conditions: [
      'Verify the Steam-N variant is the US-bound version.',
      'Steam functions may need proprietary cleaning solution.',
      'Check return eligibility for opened floor-care products.'
    ],
    code: 'Check the listing for an on-page coupon; none was reported by the source.',
    notablyLow: false,
    usualEstimated: false
  },
  {
    id: 'kindle-paperwhite',
    product: 'Kindle Paperwhite',
    store: 'Amazon',
    category: 'Tech',
    price: 129.99,
    usual: 199.99,
    url: 'https://www.amazon.com/s?k=kindle+paperwhite',
    source: 'mythpost / NYP',
    note: 'Essentially the annual price floor. Reliable rather than surprising — Black Friday brings this out every year.',
    conditions: [
      'Confirm the storage size and whether the screen is the Signature Edition.',
      'With special offers (ads) prices are usually lower.',
      'Check the seller is Amazon.com.'
    ],
    code: 'No code reported — price shown on the listing.',
    notablyLow: false,
    usualEstimated: false
  },
  {
    id: 'nba-2k27-ps5',
    product: 'NBA 2K27 PS5',
    store: 'Amazon',
    category: 'Gaming',
    price: 29.99,
    usual: 67.99,
    url: 'https://www.amazon.com/s?k=nba+2k27+ps5',
    source: 'Benzinga',
    note: 'Annual sports titles drop fast after release. This is a good price, but it is the normal pattern rather than a rare event.',
    conditions: [
      'Confirm it is the PS5 disc edition or download code you actually want.',
      'Download keys cannot be returned once revealed.',
      'Check regional compatibility of any code.'
    ],
    code: 'No code reported by the source.',
    notablyLow: true,
    usualEstimated: false
  },
  {
    id: 'beats-studio-pro',
    product: 'Beats Studio Pro',
    store: 'Walmart',
    category: 'Audio',
    price: 99,
    usual: 299,
    url: 'https://www.walmart.com/search?q=beats+studio+pro',
    source: 'Benzinga',
    note: 'Deep Beats discounts are a Black Friday staple. Compare against AirPods Max before deciding which ecosystem you want.',
    conditions: [
      'Check colour variants — some are priced higher.',
      'Confirm it is Studio Pro, not Studio 3.',
      'Verify the seller on Walmart marketplace.'
    ],
    code: 'No code reported by the source.',
    notablyLow: true,
    usualEstimated: false
  },
  {
    id: 'nintendo-switch-2-mario-kart',
    product: 'Nintendo Switch 2 + Mario Kart World',
    store: 'Walmart',
    category: 'Gaming',
    price: 499.99,
    usual: 549.99,
    url: 'https://www.walmart.com/search?q=nintendo+switch+2+mario+kart+world+bundle',
    source: 'Benzinga',
    note: 'Only about nine percent off — mostly a bundle arrangement rather than a real break on the console. Wait unless you need it now.',
    conditions: [
      'This is a bundle price, not a standalone console price.',
      'Mario Kart World may be a download code rather than a cartridge.',
      'High demand means stock may be limited.'
    ],
    code: 'No code reported by the source.',
    notablyLow: false,
    usualEstimated: false
  },
  {
    id: 'playstation-plus-premium-annual',
    product: 'PlayStation Plus Premium annual',
    store: 'PlayStation',
    category: 'Gaming',
    price: 107.19,
    usual: 159.99,
    url: 'https://www.playstation.com/en-us/search/?q=playstation%20plus%20premium',
    source: 'PCGuide',
    note: 'A useful cut on a 12-month plan, but watch the renewal: the next year usually bills at the higher rate.',
    conditions: [
      'Annual plan billed once; auto-renewal may switch to the standard price.',
      'Existing members may see a different upgrade price.',
      'Regional pricing and tax are applied at checkout.'
    ],
    code: 'No code reported — discount applied on the plan page.',
    notablyLow: false,
    usualEstimated: false
  },
  {
    id: 'tcl-55-4k-roku-tv',
    product: 'TCL 55-inch 4K Roku TV',
    store: 'Walmart',
    category: 'TVs',
    price: 168,
    usual: 300,
    url: 'https://www.walmart.com/search?q=tcl+55+inch+4k+roku+tv',
    source: 'Benzinga',
    note: 'The usual price here is estimated from the category, so the percentage is approximate. Compare with the Hisense 65-inch before buying.',
    conditions: [
      'Usual price is a category estimate, not a confirmed pre-sale price.',
      'Check the exact model number and screen size in the listing.',
      'Delivery fees may not be included.'
    ],
    code: 'No code reported by the source.',
    notablyLow: false,
    usualEstimated: true
  }
];
