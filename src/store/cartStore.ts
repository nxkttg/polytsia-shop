import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Product } from '../api/types';
import { discountedPrice } from '../utils/format';

/** Те, що зберігаємо про товар у кошику (без зайвих полів відповіді API). */
export type CartProduct = Pick<
  Product,
  'id' | 'title' | 'price' | 'discountPercentage' | 'thumbnail' | 'stock'
>;

export interface CartItem {
  product: CartProduct;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (product: CartProduct, quantity?: number) => void;
  setQuantity: (id: number, quantity: number) => void;
  removeItem: (id: number) => void;
  clear: () => void;
}

const clamp = (value: number, max: number) => Math.max(1, Math.min(value, Math.max(max, 1)));

/**
 * Спільний стан кошика (рівень B — Zustand).
 * Його читають компоненти з різних гілок дерева: Header (лічильник),
 * CartPage, CheckoutPage, ProductPage. persist синхронізує кошик з localStorage.
 */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (product, quantity = 1) => {
        set((state) => {
          const existing = state.items.find((item) => item.product.id === product.id);
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.product.id === product.id
                  ? { ...item, quantity: clamp(item.quantity + quantity, product.stock) }
                  : item,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                product: {
                  id: product.id,
                  title: product.title,
                  price: product.price,
                  discountPercentage: product.discountPercentage,
                  thumbnail: product.thumbnail,
                  stock: product.stock,
                },
                quantity: clamp(quantity, product.stock),
              },
            ],
          };
        });
      },
      setQuantity: (id, quantity) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === id
              ? { ...item, quantity: clamp(quantity, item.product.stock) }
              : item,
          ),
        }));
      },
      removeItem: (id) => {
        set((state) => ({ items: state.items.filter((item) => item.product.id !== id) }));
      },
      clear: () => {
        set({ items: [] });
      },
    }),
    { name: 'polytsia-cart', storage: createJSONStorage(() => localStorage) },
  ),
);

/* Селектори: компонент підписується лише на потрібну частину стану. */
export const selectTotalQuantity = (state: CartState) =>
  state.items.reduce((sum, item) => sum + item.quantity, 0);

/** Ціна одиниці зі знижкою — та сама, що на картці товару. */
export const unitPrice = (product: CartProduct) =>
  discountedPrice(product.price, product.discountPercentage);

export const selectTotalPrice = (state: CartState) =>
  Math.round(
    state.items.reduce((sum, item) => sum + unitPrice(item.product) * item.quantity, 0) * 100,
  ) / 100;

export const selectQuantityOf = (id: number) => (state: CartState) =>
  state.items.find((item) => item.product.id === id)?.quantity ?? 0;
