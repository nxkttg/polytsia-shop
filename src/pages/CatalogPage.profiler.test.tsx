import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Profiler, type ProfilerOnRenderCallback } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { routes } from '../routes';
import { categories, makeProduct, productsResponse } from '../test/fixtures';
import { createTestQueryClient, mockApi, route } from '../test/utils';

interface Commit {
  phase: string;
  actualDuration: number;
  baseDuration: number;
}

/**
 * Вимірювання React Profiler: скільки коштує один коміт під час введення в пошук.
 * actualDuration — час рендеру того, що реально перерендерилось;
 * baseDuration — скільки коштував би рендер усього дерева без мемоізації.
 * Якщо сітка товарів не перерендерюється, actualDuration ≪ baseDuration.
 */
describe('Profiler: введення в пошук каталогу', () => {
  it('не перерендерює сітку товарів на кожне натискання клавіші', async () => {
    const many = Array.from({ length: 12 }, (_, i) => makeProduct({ id: i + 1 }));
    mockApi(route('/products', productsResponse(many)), route('/products/categories', categories));

    const commits: Commit[] = [];
    const onRender: ProfilerOnRenderCallback = (_id, phase, actualDuration, baseDuration) => {
      commits.push({ phase, actualDuration, baseDuration });
    };

    const router = createMemoryRouter(routes, { initialEntries: ['/'] });
    render(
      <Profiler id="App" onRender={onRender}>
        <QueryClientProvider client={createTestQueryClient()}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </Profiler>,
    );
    await screen.findAllByRole('article');

    const user = userEvent.setup();
    const input = screen.getByRole('searchbox', { name: 'Пошук' });
    const start = commits.length;
    // Друкуємо швидше за затримку debounce, тож запит ще не пішов.
    await user.type(input, 'phone');
    const typing = commits.slice(start).filter((c) => c.phase === 'update');

    const actual = typing.reduce((sum, c) => sum + c.actualDuration, 0) / typing.length;
    const base = typing.reduce((sum, c) => sum + c.baseDuration, 0) / typing.length;
    console.info(
      `[Profiler] комітів під час введення: ${typing.length}; ` +
        `actualDuration у середньому ${actual.toFixed(2)} мс; baseDuration ${base.toFixed(2)} мс; ` +
        `частка дерева, що перерендерилась: ${((actual / base) * 100).toFixed(0)}%`,
    );

    expect(typing.length).toBeGreaterThanOrEqual(5);
    // Без memo/useCallback перерендерювалось ~28 % дерева (сітка + 12 карток),
    // з ними — лише сторінка з полем пошуку, ~3–5 %.
    expect(actual / base).toBeLessThan(0.15);
  });
});
