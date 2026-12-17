import { request } from './client';
import type { Category, Product, ProductListParams, ProductsResponse, SortOption } from './types';

const LIST_FIELDS = 'title,price,discountPercentage,rating,stock,thumbnail,category,brand';

const SORT_QUERY: Record<SortOption, string> = {
  default: '',
  'price-asc': '&sortBy=price&order=asc',
  'price-desc': '&sortBy=price&order=desc',
  'rating-desc': '&sortBy=rating&order=desc',
};

function sortLocally(products: Product[], sort: SortOption): Product[] {
  const copy = [...products];
  if (sort === 'price-asc') copy.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') copy.sort((a, b) => b.price - a.price);
  if (sort === 'rating-desc') copy.sort((a, b) => b.rating - a.rating);
  return copy;
}

/**
 * Список товарів з пошуком, категорією, сортуванням і пагінацією.
 *
 * DummyJSON не вміє поєднувати пошук і категорію в одному запиті, тому
 * в цьому випадку завантажуємо всю категорію (вона невелика) і фільтруємо
 * та розбиваємо на сторінки на клієнті. Відповідь має однакову форму в усіх гілках.
 */
export async function getProducts(
  params: ProductListParams,
  signal?: AbortSignal,
): Promise<ProductsResponse> {
  const { q, category, sort, page, pageSize } = params;
  const skip = (page - 1) * pageSize;
  const query = q.trim();

  if (query && category) {
    const all = await request<ProductsResponse>(
      `/products/category/${encodeURIComponent(category)}?limit=0&select=${LIST_FIELDS}`,
      { signal },
    );
    const needle = query.toLowerCase();
    const filtered = sortLocally(
      all.products.filter((p) => p.title.toLowerCase().includes(needle)),
      sort,
    );
    return {
      products: filtered.slice(skip, skip + pageSize),
      total: filtered.length,
      skip,
      limit: pageSize,
    };
  }

  const paging = `limit=${pageSize}&skip=${skip}&select=${LIST_FIELDS}${SORT_QUERY[sort]}`;

  if (query) {
    return request<ProductsResponse>(`/products/search?q=${encodeURIComponent(query)}&${paging}`, {
      signal,
    });
  }
  if (category) {
    return request<ProductsResponse>(
      `/products/category/${encodeURIComponent(category)}?${paging}`,
      { signal },
    );
  }
  return request<ProductsResponse>(`/products?${paging}`, { signal });
}

export function getProduct(id: number, signal?: AbortSignal): Promise<Product> {
  return request<Product>(`/products/${id}`, { signal });
}

export function getCategories(signal?: AbortSignal): Promise<Category[]> {
  return request<Category[]>('/products/categories', { signal });
}
