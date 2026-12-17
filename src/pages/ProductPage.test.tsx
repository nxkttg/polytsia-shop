import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useCartStore } from '../store/cartStore';
import { makeProduct } from '../test/fixtures';
import { mockApi, renderApp, route, urlOf } from '../test/utils';

describe('Сторінка товару', () => {
  it('завантажує товар за id з параметра маршруту', async () => {
    const fetchMock = mockApi(route('/products/7', makeProduct({ id: 7, title: 'MacBook Air' })));
    renderApp('/products/7');

    expect(await screen.findByRole('heading', { level: 1, name: 'MacBook Air' })).toBeVisible();
    expect(urlOf(fetchMock.mock.calls[0]?.[0])).toContain('/products/7');
    expect(document.title).toBe('MacBook Air — Полиця');
  });

  it('додає обрану кількість у кошик', async () => {
    mockApi(route('/products/7', makeProduct({ id: 7, title: 'MacBook Air', stock: 5 })));
    const user = userEvent.setup();
    renderApp('/products/7');

    await user.click(await screen.findByRole('button', { name: 'Збільшити кількість' }));
    await user.click(screen.getByRole('button', { name: 'Додати в кошик' }));

    expect(screen.getByText('Додано в кошик: 2 шт.')).toBeInTheDocument();
    expect(useCartStore.getState().items[0]?.quantity).toBe(2);
  });

  it('показує «Товар не знайдено» для 404 від API', async () => {
    mockApi(route('/products/9999', { message: "Product with id '9999' not found" }, 404));
    renderApp('/products/9999');

    expect(await screen.findByRole('heading', { name: 'Товар не знайдено' })).toBeVisible();
  });

  it('показує сторінку 404 для невідомої адреси', async () => {
    mockApi();
    renderApp('/no-such-page');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Сторінку не знайдено' }),
    ).toBeVisible();
  });
});
