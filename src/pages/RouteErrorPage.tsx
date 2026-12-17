import { Link, useRouteError } from 'react-router';

/** Запасний екран, якщо під час рендеру маршруту сталася непередбачена помилка. */
export function RouteErrorPage() {
  const error = useRouteError();
  const message = error instanceof Error ? error.message : 'Невідома помилка';

  return (
    <main className="container main">
      <div className="status status--error" role="alert">
        <h1>Сталася помилка</h1>
        <p>{message}</p>
        <Link to="/" className="button">
          На головну
        </Link>
      </div>
    </main>
  );
}
