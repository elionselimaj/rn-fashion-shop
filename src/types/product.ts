import type { Category } from '@constants/catalogue';

/** A product as DummyJSON returns it, reduced to the fields we read. */
export type ProductDto = {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  rating: number;
  images: string[];
};

export type ProductListResponse = {
  products: ProductDto[];
};

/** A product as the app uses it. */
export type Product = {
  id: number;
  title: string;
  description: string;
  category: Category;
  price: number;
  rating: number;
  images: string[];
};
