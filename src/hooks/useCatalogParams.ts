import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { ProductListParams, SortOption } from '../api/types';

export const PAGE_SIZE = 12;

const SORTS: readonly SortOption[] = ['default', 'price-asc', 'price-desc', 'rating-desc'];

const isSort = (value: string | null): value is SortOption =>
  value !== null && (SORTS as readonly string[]).includes(value);

type Patch = Partial<Omit<ProductListParams, 'pageSize'>>;

/**
 * Стан фільтрів каталогу живе в URL (?q=&category=&sort=&page=),
 * тому посиланням на відфільтрований каталог можна поділитися,
 * а кнопка «Назад» повертає попередній фільтр.
 */
export function useCatalogParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = useMemo<ProductListParams>(() => {
    const page = Number(searchParams.get('page'));
    const sort = searchParams.get('sort');
    return {
      q: searchParams.get('q') ?? '',
      category: searchParams.get('category') ?? '',
      sort: isSort(sort) ? sort : 'default',
      page: Number.isInteger(page) && page > 0 ? page : 1,
      pageSize: PAGE_SIZE,
    };
  }, [searchParams]);

  const update = useCallback(
    (patch: Patch) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(patch)) {
            const str = String(value);
            if (str === '' || str === 'default' || (key === 'page' && str === '1')) {
              next.delete(key);
            } else {
              next.set(key, str);
            }
          }
          // Будь-яка зміна фільтра, крім сторінки, повертає на першу сторінку.
          if (!('page' in patch)) next.delete('page');
          return next;
        },
        { replace: 'q' in patch },
      );
    },
    [setSearchParams],
  );

  return { params, update };
}
