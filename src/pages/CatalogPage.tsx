import { useCallback, useEffect, useRef, useState } from 'react';
import type { Product } from '../api/types';
import { CatalogToolbar } from '../components/CatalogToolbar';
import { Pagination } from '../components/Pagination';
import { ProductGrid } from '../components/ProductGrid';
import { EmptyState, ErrorState, LoadingState } from '../components/StatusViews';
import { useCatalogParams } from '../hooks/useCatalogParams';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useCategories, useProducts } from '../queries/products';
import { useCartStore } from '../store/cartStore';
import { pluralizeItems } from '../utils/format';

/**
 * Контейнер каталогу (патерн Container/Presentational):
 * читає URL, робить запити, працює зі стором і передає готові дані
 * презентаційним компонентам CatalogToolbar, ProductGrid і Pagination.
 */
export function CatalogPage() {
  useDocumentTitle('Каталог');
  const { params, update } = useCatalogParams();
  const products = useProducts(params);
  const categories = useCategories();
  const addItem = useCartStore((s) => s.addItem);

  // Текст пошуку змінюється на кожне натискання клавіші,
  // а в URL (і в запит) потрапляє з затримкою.
  const [searchText, setSearchText] = useState(params.q);
  const [syncedQ, setSyncedQ] = useState(params.q);
  if (params.q !== syncedQ) {
    // URL змінився ззовні (кнопка «Назад») — оновлюємо поле.
    setSyncedQ(params.q);
    setSearchText(params.q);
  }

  const debouncedSearch = useDebouncedValue(searchText);
  const lastDebounced = useRef(debouncedSearch);
  useEffect(() => {
    if (debouncedSearch === lastDebounced.current) return;
    lastDebounced.current = debouncedSearch;
    if (debouncedSearch !== params.q) update({ q: debouncedSearch });
  }, [debouncedSearch, params.q, update]);

  // Стабільне посилання: без useCallback memo у ProductGrid не спрацює.
  const handleAddToCart = useCallback(
    (product: Product) => {
      addItem(product);
    },
    [addItem],
  );

  const totalPages = products.data ? Math.ceil(products.data.total / params.pageSize) : 0;

  return (
    <section aria-labelledby="catalog-title">
      <div className="page-head">
        <h1 id="catalog-title">Каталог</h1>
        {products.data && (
          <p className="muted" aria-live="polite">
            Знайдено: {pluralizeItems(products.data.total)}
          </p>
        )}
      </div>

      <CatalogToolbar
        searchText={searchText}
        onSearchTextChange={setSearchText}
        category={params.category}
        categories={categories.data ?? []}
        onCategoryChange={(category) => {
          update({ category });
        }}
        sort={params.sort}
        onSortChange={(sort) => {
          update({ sort });
        }}
      />

      {products.isPending ? (
        <LoadingState label="Завантажуємо товари…" />
      ) : products.isError ? (
        <ErrorState
          title="Не вдалося завантажити товари"
          error={products.error}
          onRetry={() => void products.refetch()}
        />
      ) : products.data.products.length === 0 ? (
        <EmptyState title="Нічого не знайдено">
          <p>Спробуйте інший запит або скиньте фільтри.</p>
          <button
            type="button"
            className="button"
            onClick={() => {
              setSearchText('');
              update({ q: '', category: '', sort: 'default' });
            }}
          >
            Скинути фільтри
          </button>
        </EmptyState>
      ) : (
        <div className={products.isPlaceholderData ? 'is-stale' : undefined}>
          <ProductGrid products={products.data.products} onAddToCart={handleAddToCart} />
          <Pagination
            page={params.page}
            totalPages={totalPages}
            onChange={(page) => {
              update({ page });
            }}
          />
        </div>
      )}
    </section>
  );
}
