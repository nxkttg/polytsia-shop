import { describe, expect, it } from 'vitest';
import { makeProduct } from '../test/fixtures';
import { selectTotalPrice, selectTotalQuantity, useCartStore } from './cartStore';

const { getState } = useCartStore;

describe('cartStore', () => {
  it('додає товар і збільшує кількість, якщо він уже є в кошику', () => {
    const product = makeProduct({ id: 1, price: 10, stock: 10 });
    getState().addItem(product);
    getState().addItem(product, 2);

    expect(getState().items).toHaveLength(1);
    expect(getState().items[0]?.quantity).toBe(3);
  });

  it('не дає покласти більше, ніж є на складі', () => {
    const product = makeProduct({ id: 1, stock: 2 });
    getState().addItem(product, 5);
    getState().setQuantity(1, 10);

    expect(getState().items[0]?.quantity).toBe(2);
  });

  it('рахує загальну кількість і суму з урахуванням знижок', () => {
    getState().addItem(makeProduct({ id: 1, price: 10, discountPercentage: 10 }), 2);
    getState().addItem(makeProduct({ id: 2, price: 5, discountPercentage: 0 }), 1);

    expect(selectTotalQuantity(getState())).toBe(3);
    expect(selectTotalPrice(getState())).toBe(23); // 2 × 9 + 5
  });

  it('видаляє товар і очищує кошик', () => {
    getState().addItem(makeProduct({ id: 1 }));
    getState().addItem(makeProduct({ id: 2 }));
    getState().removeItem(1);
    expect(getState().items.map((i) => i.product.id)).toEqual([2]);

    getState().clear();
    expect(getState().items).toEqual([]);
  });
});
