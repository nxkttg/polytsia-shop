import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Cart } from '../api/types';

export interface PlacedOrder {
  cart: Cart;
  placedAt: string;
}

interface OrdersState {
  orders: PlacedOrder[];
  addOrder: (cart: Cart) => void;
}

/**
 * Історія замовлень, оформлених у цьому браузері.
 * DummyJSON не зберігає нові кошики, тому відповідь POST /carts/add
 * зберігаємо самі — так радить і умова завдання.
 */
export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      orders: [],
      addOrder: (cart) => {
        set((state) => ({
          orders: [{ cart, placedAt: new Date().toISOString() }, ...state.orders],
        }));
      },
    }),
    { name: 'polytsia-orders', storage: createJSONStorage(() => localStorage) },
  ),
);
