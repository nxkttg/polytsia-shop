import type { ReactNode } from 'react';

/** Три стани, які має кожен екран з даними: завантаження, помилка, порожньо. */

export function LoadingState({ label = 'Завантаження…' }: { label?: string }) {
  return (
    <div className="status status--loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  error: unknown;
  onRetry?: () => void;
}

export function ErrorState({ title = 'Щось пішло не так', error, onRetry }: ErrorStateProps) {
  const message = error instanceof Error ? error.message : 'Невідома помилка';
  return (
    <div className="status status--error" role="alert">
      <h2 className="status__title">{title}</h2>
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="button" onClick={onRetry}>
          Спробувати ще раз
        </button>
      )}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  children?: ReactNode;
}

export function EmptyState({ title, children }: EmptyStateProps) {
  return (
    <div className="status status--empty">
      <h2 className="status__title">{title}</h2>
      {children}
    </div>
  );
}
