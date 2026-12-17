import { useEffect } from 'react';

const APP_NAME = 'Полиця';

/**
 * Змінює заголовок вкладки. Без цього хука кожна сторінка мала б
 * однаковий useEffect з document.title — хук прибирає це дублювання.
 */
export function useDocumentTitle(title: string | undefined) {
  useEffect(() => {
    const previous = document.title;
    document.title = title ? `${title} — ${APP_NAME}` : APP_NAME;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
