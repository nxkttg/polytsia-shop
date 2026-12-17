import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createCart, DEMO_USER_ID, getUserCarts } from '../api/carts';
import type { NewCartRequest } from '../api/types';
import { useOrdersStore } from '../store/ordersStore';

export const orderKeys = {
  all: ['orders'] as const,
  byUser: (userId: number) => [...orderKeys.all, 'user', userId] as const,
};

/** Замовлення демо-користувача, які зберігаються на сервері DummyJSON. */
export function useServerOrders() {
  return useQuery({
    queryKey: orderKeys.byUser(DEMO_USER_ID),
    queryFn: ({ signal }) => getUserCarts(DEMO_USER_ID, signal),
  });
}

/**
 * Мутація оформлення замовлення (форма рівня C).
 * onSuccess: зберігаємо відповідь сервера в історії (сервер лише імітує запис)
 * та інвалідуємо список замовлень, щоб він перезавантажився.
 */
export function useCreateOrder() {
  const queryClient = useQueryClient();
  const addOrder = useOrdersStore((s) => s.addOrder);

  return useMutation({
    mutationFn: (payload: NewCartRequest) => createCart(payload),
    onSuccess: async (cart) => {
      addOrder(cart);
      await queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}
