import { screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '../store/cartStore';
import { useOrdersStore } from '../store/ordersStore';
import { createdCart, makeProduct } from '../test/fixtures';
import { mockApi, renderApp, route } from '../test/utils';

async function fillValidForm(user: UserEvent) {
  await user.type(await screen.findByLabelText(/Імʼя та прізвище/), 'Оксана Незбрицька');
  await user.type(screen.getByLabelText(/Email/), 'oksana@example.com');
  const phone = screen.getByLabelText(/Телефон/);
  await user.clear(phone);
  await user.type(phone, '+380671234567');
  await user.type(screen.getByLabelText(/Місто/), 'Острог');
  await user.type(screen.getByLabelText(/^Адреса/), 'вул. Семінарська, 2');
  await user.click(screen.getByLabelText(/Погоджуюся/));
}

describe('Оформлення замовлення', () => {
  beforeEach(() => {
    useCartStore.getState().addItem(makeProduct({ id: 1, title: 'iPhone 15', price: 999 }), 2);
  });

  it('показує помилки валідації, привʼязані до полів', async () => {
    mockApi();
    const user = userEvent.setup();
    renderApp('/checkout');

    await user.click(await screen.findByRole('button', { name: 'Підтвердити замовлення' }));

    const name = screen.getByLabelText(/Імʼя та прізвище/);
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('Вкажіть імʼя та прізвище');
    expect(screen.getByLabelText(/Телефон/)).toHaveAccessibleDescription(
      'Формат: +380XXXXXXXXX Телефон у форматі +380XXXXXXXXX',
    );
    // Фокус переходить на перше поле з помилкою.
    expect(name).toHaveFocus();
  });

  it('надсилає POST /carts/add, показує успіх і очищує кошик', async () => {
    const fetchMock = mockApi(route('/carts/add', createdCart, 200, 'POST'));
    const user = userEvent.setup();
    renderApp('/checkout');

    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Підтвердити замовлення' }));

    expect(
      await screen.findByRole('heading', { name: 'Дякуємо! Замовлення №51 оформлено' }),
    ).toBeVisible();

    const [, init] = fetchMock.mock.calls[0] ?? [];
    expect(init?.method).toBe('POST');
    expect(JSON.parse(init?.body as string)).toEqual({
      userId: 5,
      products: [{ id: 1, quantity: 2 }],
    });
    await waitFor(() => {
      expect(useCartStore.getState().items).toEqual([]);
    });
    expect(useOrdersStore.getState().orders[0]?.cart.id).toBe(51);
  });

  it('показує помилку сервера й не очищує кошик', async () => {
    mockApi(route('/carts/add', { message: 'Service unavailable' }, 503, 'POST'));
    const user = userEvent.setup();
    renderApp('/checkout');

    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Підтвердити замовлення' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Service unavailable');
    expect(useCartStore.getState().items).toHaveLength(1);
  });
});
