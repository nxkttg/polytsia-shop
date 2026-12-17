import { request } from './client';
import type { Cart, CartsResponse, NewCartRequest } from './types';

/** Демо-користувач DummyJSON, від імені якого оформлюємо замовлення. */
export const DEMO_USER_ID = 5;

/**
 * POST /carts/add — DummyJSON імітує запис: повертає створений кошик із цінами,
 * але не зберігає його. Тому після успіху застосунок сам додає замовлення
 * в історію (див. ordersStore).
 */
export function createCart(payload: NewCartRequest, signal?: AbortSignal): Promise<Cart> {
  return request<Cart>('/carts/add', { method: 'POST', body: payload, signal });
}

export function getUserCarts(userId: number, signal?: AbortSignal): Promise<CartsResponse> {
  return request<CartsResponse>(`/carts/user/${userId}`, { signal });
}
