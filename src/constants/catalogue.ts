/** The DummyJSON categories the shop sells, in the order of the filter. */
export const CATEGORIES = [
  'womens-bags',
  'womens-dresses',
  'womens-shoes',
  'womens-jewellery',
  'sunglasses',
] as const;

export type Category = (typeof CATEGORIES)[number];

/** What the feed can be filtered by: one category, or everything. */
export type CategoryFilter = Category | 'all';

export const CATEGORY_LABELS: Record<CategoryFilter, string> = {
  all: 'All',
  'womens-bags': 'Bags',
  'womens-dresses': 'Dresses',
  'womens-shoes': 'Shoes',
  'womens-jewellery': 'Jewellery',
  sunglasses: 'Sunglasses',
};

// The public API also returns real brands, which this sample does not show.
// An allowlist is safer than a blocklist: a product added upstream stays out
// until someone has looked at it.
const APPROVED_IDS: ReadonlySet<number> = new Set([
  154, 155, 157, 158, 172, 175, 176, 177, 178, 179, 180, 182, 183, 184, 185,
  187, 189,
]);

// The first photo of these shows a stamped insole.
const SKIPS_FIRST_PHOTO: ReadonlySet<number> = new Set([185, 187]);

export const isApproved = (id: number) => APPROVED_IDS.has(id);

export const approvedImages = (id: number, images: string[]) =>
  SKIPS_FIRST_PHOTO.has(id) ? images.slice(1) : images;

export const isCategory = (value: string): value is Category =>
  CATEGORIES.some(category => category === value);
