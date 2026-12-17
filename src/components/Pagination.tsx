interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

/** Номери сторінок навколо поточної: 1 … 4 5 [6] 7 8 … 17 */
function visiblePages(page: number, totalPages: number): (number | 'gap')[] {
  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const result: (number | 'gap')[] = [];
  sorted.forEach((p, index) => {
    const prev = sorted[index - 1];
    if (prev !== undefined && p - prev > 1) result.push('gap');
    result.push(p);
  });
  return result;
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Сторінки каталогу">
      <button
        type="button"
        className="button button--ghost"
        onClick={() => {
          onChange(page - 1);
        }}
        disabled={page <= 1}
      >
        ← Назад
      </button>
      <ul className="pagination__list">
        {visiblePages(page, totalPages).map((p, index) =>
          p === 'gap' ? (
            <li key={`gap-${index}`} aria-hidden="true" className="pagination__gap">
              …
            </li>
          ) : (
            <li key={p}>
              <button
                type="button"
                className="pagination__page"
                aria-current={p === page ? 'page' : undefined}
                aria-label={`Сторінка ${p}`}
                onClick={() => {
                  onChange(p);
                }}
              >
                {p}
              </button>
            </li>
          ),
        )}
      </ul>
      <button
        type="button"
        className="button button--ghost"
        onClick={() => {
          onChange(page + 1);
        }}
        disabled={page >= totalPages}
      >
        Далі →
      </button>
    </nav>
  );
}
