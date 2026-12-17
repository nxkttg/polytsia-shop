/**
 * Базовий HTTP-клієнт. Компоненти не викликають fetch напряму —
 * усі запити проходять через модуль API (src/api).
 */

export const API_URL: string = import.meta.env.VITE_API_URL ?? 'https://dummyjson.com';

/** Помилка запиту з HTTP-статусом, щоб UI міг розрізняти 404 і збій мережі. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** AbortSignal від TanStack Query: запит скасовується, коли він уже не потрібен. */
  signal?: AbortSignal;
}

function isMessageBody(value: unknown): value is { message: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'message' in value &&
    typeof value.message === 'string'
  );
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal } = options;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    // Скасування — не помилка для користувача, прокидаємо далі як є.
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError('Не вдалося зʼєднатися із сервером. Перевірте інтернет.', 0);
  }

  if (!response.ok) {
    const data: unknown = await response.json().catch(() => null);
    const message = isMessageBody(data) ? data.message : `Помилка сервера (${response.status})`;
    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
}
