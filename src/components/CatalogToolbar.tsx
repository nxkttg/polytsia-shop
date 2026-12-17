import type { Category, SortOption } from '../api/types';

interface CatalogToolbarProps {
  searchText: string;
  onSearchTextChange: (value: string) => void;
  category: string;
  categories: Category[];
  onCategoryChange: (value: string) => void;
  sort: SortOption;
  onSortChange: (value: SortOption) => void;
}

const SORT_LABELS: Record<SortOption, string> = {
  default: 'За замовчуванням',
  'price-asc': 'Спершу дешевші',
  'price-desc': 'Спершу дорожчі',
  'rating-desc': 'За рейтингом',
};

/** Керовані поля фільтрів. Стану не має — усе приходить через пропси. */
export function CatalogToolbar({
  searchText,
  onSearchTextChange,
  category,
  categories,
  onCategoryChange,
  sort,
  onSortChange,
}: CatalogToolbarProps) {
  return (
    <form
      className="toolbar"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <div className="field">
        <label htmlFor="search">Пошук</label>
        <input
          id="search"
          type="search"
          value={searchText}
          placeholder="Наприклад, phone"
          autoComplete="off"
          onChange={(event) => {
            onSearchTextChange(event.target.value);
          }}
        />
      </div>
      <div className="field">
        <label htmlFor="category">Категорія</label>
        <select
          id="category"
          value={category}
          onChange={(event) => {
            onCategoryChange(event.target.value);
          }}
        >
          <option value="">Усі категорії</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="sort">Сортування</label>
        <select
          id="sort"
          value={sort}
          onChange={(event) => {
            onSortChange(event.target.value as SortOption);
          }}
        >
          {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
            <option key={key} value={key}>
              {SORT_LABELS[key]}
            </option>
          ))}
        </select>
      </div>
    </form>
  );
}
