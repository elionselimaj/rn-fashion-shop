import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';
import type { CategoryFilter } from '@constants/catalogue';
import type { Product } from '@typings/product';
import Api from './Api';

export const PRODUCTS_KEY = 'products';
export const PRODUCT_KEY = 'product';

const productQuery = (id: number) => ({
  queryKey: [PRODUCT_KEY, id] as const,
  queryFn: ({ signal }: { signal: AbortSignal }) => Api.getProduct(id, signal),
});

/** The product as a list already loaded it, with how old that copy is. */
const findInLists = (queryClient: QueryClient, id: number) => {
  const lists = queryClient
    .getQueryCache()
    .findAll({ queryKey: [PRODUCTS_KEY] });
  for (const { queryKey, state } of lists) {
    const product = queryClient
      .getQueryData<Product[]>(queryKey)
      ?.find(item => item.id === id);
    if (product) return { product, updatedAt: state.dataUpdatedAt };
  }
  return undefined;
};

export const useProducts = (filter: CategoryFilter) => {
  const queryClient = useQueryClient();
  const allKey = [PRODUCTS_KEY, 'all'];
  const { data, isPending, isError, isRefetching, refetch } = useQuery({
    queryKey: [PRODUCTS_KEY, filter],
    queryFn: ({ signal }) => Api.getProducts(filter, signal),
    // a category opens at once from the full list, if that is loaded
    initialData: () =>
      filter === 'all'
        ? undefined
        : queryClient
            .getQueryData<Product[]>(allKey)
            ?.filter(({ category }) => category === filter),
    initialDataUpdatedAt: () =>
      queryClient.getQueryState(allKey)?.dataUpdatedAt,
  });
  return { products: data ?? [], isPending, isError, isRefetching, refetch };
};

export const useProduct = (id: number) => {
  const queryClient = useQueryClient();
  const { data, isPending, isError, refetch } = useQuery({
    ...productQuery(id),
    // opening a card shows the list's copy at once, and refetches it only
    // when that copy is stale
    initialData: () => findInLists(queryClient, id)?.product,
    initialDataUpdatedAt: () => findInLists(queryClient, id)?.updatedAt,
  });
  return { product: data, isPending, isError, refetch };
};

/** Warms a product's detail while the finger is still down. */
export const usePrefetchProduct = () => {
  const queryClient = useQueryClient();
  return (id: number) => queryClient.prefetchQuery(productQuery(id));
};
