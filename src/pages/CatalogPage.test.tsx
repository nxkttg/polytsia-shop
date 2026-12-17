import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { categories, productsResponse } from '../test/fixtures';
import { mockApi, renderApp, route, urlOf } from '../test/utils';

describe('Каталог', () => {
  it('показує завантаження, а потім товари з API', async () => {
    mockApi(route('/products', productsResponse()), route('/products/categories', categories));
    renderApp('/');

    expect(screen.getByRole('status')).toHaveTextContent('Завантажуємо товари');
    const grid = await screen.findByRole('list', { name: 'Товари' });
    expect(within(grid).getAllByRole('article')).toHaveLength(3);
    expect(screen.getByRole('link', { name: 'iPhone 15' })).toHaveAttribute('href', '/products/1');
  });

  it('показує помилку й повторює запит за кнопкою', async () => {
    let calls = 0;
    mockApi(route('/products/categories', categories), (url) => {
      if (url.pathname !== '/products') return undefined;
      calls += 1;
      return calls === 1
        ? { status: 500, body: { message: 'Сервер недоступний' } }
        : { body: productsResponse() };
    });
    const user = userEvent.setup();
    renderApp('/');

    expect(await screen.findByRole('alert')).toHaveTextContent('Сервер недоступний');
    await user.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));
    expect(await screen.findByRole('link', { name: 'iPhone 15' })).toBeInTheDocument();
  });

  it('показує порожній стан, якщо нічого не знайдено', async () => {
    mockApi(
      route('/products/search', productsResponse([])),
      route('/products/categories', categories),
    );
    renderApp('/?q=zzz');

    expect(await screen.findByRole('heading', { name: 'Нічого не знайдено' })).toBeInTheDocument();
  });

  it('шукає з затримкою і пише запит у URL', async () => {
    const fetchMock = mockApi(
      route('/products', productsResponse()),
      route('/products/search', productsResponse([])),
      route('/products/categories', categories),
    );
    const user = userEvent.setup();
    const { router } = renderApp('/');
    await screen.findByRole('link', { name: 'iPhone 15' });

    await user.type(screen.getByRole('searchbox', { name: 'Пошук' }), 'phone');

    const searchCalls = () =>
      fetchMock.mock.calls.filter(([input]) => urlOf(input).includes('/products/search'));
    await waitFor(() => {
      expect(router.state.location.search).toBe('?q=phone');
      expect(searchCalls()).toHaveLength(1);
    });
    // Один запит на все слово, а не по запиту на кожну літеру.
    expect(urlOf(searchCalls()[0]?.[0])).toContain('q=phone');
  });

  it('додає товар у кошик і оновлює лічильник у шапці', async () => {
    mockApi(route('/products', productsResponse()), route('/products/categories', categories));
    const user = userEvent.setup();
    renderApp('/');

    await user.click(await screen.findByRole('button', { name: 'Додати iPhone 15 у кошик' }));
    await user.click(screen.getByRole('button', { name: 'Додати iPhone 15 у кошик' }));

    expect(screen.getByRole('link', { name: /Кошик/ })).toHaveTextContent('товарів: 2');
    expect(screen.getByRole('button', { name: 'Pixel 9: немає в наявності' })).toBeDisabled();
  });
});
