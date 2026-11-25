import { CATEGORIES } from '@constants/catalogue';
import type { Category, CategoryFilter } from '@constants/catalogue';
import type {
  Product,
  ProductDto,
  ProductListResponse,
} from '@typings/product';
import { mapProduct, mapProducts } from './mapProduct';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://dummyjson.com';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    path: string,
  ) {
    super(`Request failed with ${status}: ${path}`);
    this.name = 'ApiError';
  }
}

class Api {
  async getProducts(
    filter: CategoryFilter,
    signal?: AbortSignal,
  ): Promise<Product[]> {
    if (filter !== 'all') return this.getCategory(filter, signal);
    const lists = await Promise.all(
      CATEGORIES.map(category => this.getCategory(category, signal)),
    );
    return lists.flat();
  }

  async getProduct(id: number, signal?: AbortSignal): Promise<Product> {
    const path = `/products/${id}`;
    const product = mapProduct(await this.get<ProductDto>(path, signal));
    if (!product) throw new ApiError(404, path);
    return product;
  }

  private async getCategory(category: Category, signal?: AbortSignal) {
    const { products } = await this.get<ProductListResponse>(
      `/products/category/${category}`,
      signal,
    );
    return mapProducts(products);
  }

  private async get<T>(path: string, signal?: AbortSignal): Promise<T> {
    const response = await fetch(`${BASE_URL}${path}`, { signal });
    if (!response.ok) throw new ApiError(response.status, path);
    return response.json();
  }
}

const api = new Api();

export default api;
