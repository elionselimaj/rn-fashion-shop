import { mapProduct, mapProducts } from '../src/api/mapProduct';
import type { ProductDto } from '../src/types/product';

const dto = (overrides: Partial<ProductDto> = {}): ProductDto => ({
  id: 172,
  title: 'Blue handbag',
  description: 'A spacious bag.',
  category: 'womens-bags',
  price: 49.99,
  rating: 4.2,
  images: ['1.webp', '2.webp'],
  ...overrides,
});

describe('mapProduct', () => {
  it('keeps only the fields the app uses', () => {
    const extra = { ...dto(), brand: 'Some brand', stock: 3 };
    expect(mapProduct(extra)).toEqual(dto());
  });

  it('refuses a product outside the allowlist', () => {
    expect(mapProduct(dto({ id: 999 }))).toBeNull();
  });

  it('refuses an unknown category', () => {
    expect(mapProduct(dto({ category: 'groceries' }))).toBeNull();
  });

  it('skips the stamped first photo', () => {
    expect(mapProduct(dto({ id: 185 }))?.images).toEqual(['2.webp']);
  });
});

describe('mapProducts', () => {
  it('drops what is not in the catalogue and keeps the order', () => {
    const ids = [176, 999, 172].map(id => dto({ id }));
    expect(mapProducts(ids).map(({ id }) => id)).toEqual([176, 172]);
  });
});
