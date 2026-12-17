import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { vi } from 'vitest';
import { routes } from '../routes';

export interface MockResponse {
  status?: number;
  body: unknown;
}

/** Адреса запиту з аргументу fetch. */
export const urlOf = (input: RequestInfo | URL | undefined): string =>
  input instanceof Request ? input.url : input instanceof URL ? input.href : (input ?? '');

type Handler = (url: URL, init: RequestInit | undefined) => MockResponse | undefined;

/**
 * Підміняє глобальний fetch: кожен запит віддається першому обробнику,
 * що повернув відповідь. Невідомий запит — 500, щоб тест одразу впав.
 */
export function mockApi(...handlers: Handler[]) {
  const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(urlOf(input));
    for (const handler of handlers) {
      const result = handler(url, init);
      if (result) {
        return Promise.resolve(
          new Response(JSON.stringify(result.body), {
            status: result.status ?? 200,
            headers: { 'Content-Type': 'application/json' },
          }),
        );
      }
    }
    return Promise.resolve(
      new Response(JSON.stringify({ message: `Немає моку для ${url.pathname}` }), { status: 500 }),
    );
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

/** Обробник для шляху: route('/products/1', body). */
export const route =
  (pathname: string | RegExp, body: unknown, status = 200, method = 'GET'): Handler =>
  (url, init) => {
    const matches =
      typeof pathname === 'string' ? url.pathname === pathname : pathname.test(url.pathname);
    const sameMethod = (init?.method ?? 'GET') === method;
    return matches && sameMethod ? { status, body } : undefined;
  };

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity }, mutations: { retry: false } },
  });
}

/** Рендерить увесь застосунок (Layout + маршрути) на потрібній адресі. */
export function renderApp(path = '/') {
  const queryClient = createTestQueryClient();
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const utils = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { ...utils, router, queryClient };
}
