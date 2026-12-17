import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { useCartStore } from '../store/cartStore';
import { useOrdersStore } from '../store/ordersStore';

// jsdom не реалізує прокрутку, а ScrollRestoration її викликає.
vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
// axe-core пробує canvas для деяких перевірок; jsdom його не має.
HTMLCanvasElement.prototype.getContext = vi.fn(
  () => null,
) as typeof HTMLCanvasElement.prototype.getContext;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
  // Zustand-стори — модулі-синглтони, тож між тестами скидаємо їх вручну.
  useCartStore.setState({ items: [] });
  useOrdersStore.setState({ orders: [] });
});
