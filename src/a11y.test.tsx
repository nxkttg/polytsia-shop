import { screen } from '@testing-library/react';
import axe from 'axe-core';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from './store/cartStore';
import { useOrdersStore } from './store/ordersStore';
import { categories, createdCart, makeProduct, productsResponse } from './test/fixtures';
import { mockApi, renderApp, route } from './test/utils';

/**
 * Автоматична перевірка axe-core на кожному маршруті.
 * Контраст кольорів у jsdom не обчислюється (немає рендерингу),
 * тому його перевіряє розширення axe DevTools у браузері — див. README.
 */
async function axeViolations() {
  const result = await axe.run(document.body, {
    rules: { 'color-contrast': { enabled: false } },
  });
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(', ')}`);
}

describe('Доступність (axe-core)', () => {
  beforeEach(() => {
    mockApi(
      route('/products', productsResponse()),
      route('/products/categories', categories),
      route('/products/1', makeProduct({ id: 1, title: 'iPhone 15' })),
      route('/carts/user/5', { carts: [createdCart], total: 1, skip: 0, limit: 1 }),
    );
  });

  it('каталог', async () => {
    renderApp('/');
    await screen.findAllByRole('article');
    expect(await axeViolations()).toEqual([]);
  });

  it('сторінка товару', async () => {
    renderApp('/products/1');
    await screen.findByRole('heading', { level: 1, name: 'iPhone 15' });
    expect(await axeViolations()).toEqual([]);
  });

  it('кошик', async () => {
    useCartStore.getState().addItem(makeProduct({ id: 1, title: 'iPhone 15' }), 2);
    renderApp('/cart');
    await screen.findByRole('heading', { name: 'Кошик' });
    expect(await axeViolations()).toEqual([]);
  });

  it('оформлення замовлення (з помилками валідації)', async () => {
    useCartStore.getState().addItem(makeProduct({ id: 1, title: 'iPhone 15' }), 1);
    renderApp('/checkout');
    (await screen.findByRole('button', { name: 'Підтвердити замовлення' })).click();
    await screen.findByText('Вкажіть імʼя та прізвище');
    expect(await axeViolations()).toEqual([]);
  });

  it('замовлення', async () => {
    useOrdersStore.getState().addOrder(createdCart);
    renderApp('/orders');
    await screen.findByRole('heading', { name: 'Історія демо-акаунта на сервері' });
    await screen.findAllByRole('heading', { name: 'Замовлення №51' });
    expect(await axeViolations()).toEqual([]);
  });

  it('сторінка 404', async () => {
    renderApp('/missing');
    await screen.findByRole('heading', { name: 'Сторінку не знайдено' });
    expect(await axeViolations()).toEqual([]);
  });
});
