import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';
import { getCategories, getProduct, getProducts } from '../api/products';
import type { ProductListParams } from '../api/types';

/**
 * Фабрика ключів запитів: один ключ — один запис у кеші.
 * Ключ включає всі параметри, тож зміна фільтра = новий запит,
 * а повернення до старого фільтра бере дані з кешу.
 */
export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (params: ProductListParams) => [...productKeys.lists(), params] as const,
  detail: (id: number) => [...productKeys.all, 'detail', id] as const,
  categories: () => ['categories'] as const,
};

export const productListQuery = (params: ProductListParams) =>
  queryOptions({
    queryKey: productKeys.list(params),
    // signal від TanStack Query скасовує застарілий запит під час швидкої навігації.
    queryFn: ({ signal }) => getProducts(params, signal),
    placeholderData: keepPreviousData,
  });

export const productDetailQuery = (id: number) =>
  queryOptions({
    queryKey: productKeys.detail(id),
    queryFn: ({ signal }) => getProduct(id, signal),
  });

export const categoriesQuery = () =>
  queryOptions({
    queryKey: productKeys.categories(),
    queryFn: ({ signal }) => getCategories(signal),
    staleTime: 60 * 60 * 1000,
  });

export function useProducts(params: ProductListParams) {
  return useQuery(productListQuery(params));
}

export function useProduct(id: number) {
  return useQuery({ ...productDetailQuery(id), enabled: Number.isInteger(id) && id > 0 });
}

export function useCategories() {
  return useQuery(categoriesQuery());
}
