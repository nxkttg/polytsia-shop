import { Link } from 'react-router';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Сторінку не знайдено');
  return (
    <div className="status status--empty">
      <p className="big-code" aria-hidden="true">
        404
      </p>
      <h1>Сторінку не знайдено</h1>
      <p>Такої адреси в магазині немає.</p>
      <Link to="/" className="button">
        На головну
      </Link>
    </div>
  );
}
