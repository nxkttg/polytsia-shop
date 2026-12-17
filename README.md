# Полиця — інтернет-магазин на React

Індивідуальне завдання з дисципліни «Розробка вебзастосунків на React».
Виконала: Незбрицька Оксана, група КН-313.

**Заявлений рівень: D**

Застосунок «Полиця» — інтернет-магазин на даних [DummyJSON](https://dummyjson.com) (тема 1 з таблиці тем):

- каталог із пошуком, фільтром за категорією, сортуванням і пагінацією; стан фільтрів зберігається в URL;
- сторінка товару з галереєю, характеристиками, відгуками й вибором кількості;
- кошик зі зміною кількості та видаленням; лічильник у шапці; кошик зберігається в `localStorage`;
- оформлення замовлення: форма з валідацією, що надсилає `POST /carts/add`;
- сторінка «Мої замовлення»: оформлені в цьому браузері й історія демо-акаунта з сервера;
- сторінка 404.

**Адреса на Vercel:** [https://<project>.vercel.app/](https://polytsia-shop.vercel.app)

## Запуск локально

Потрібен Node.js 20.19+ або 22.12+.

```bash
npm install
npm run dev          # http://localhost:5173
```

| Команда                | Що робить                                    |
| ---------------------- | -------------------------------------------- |
| `npm run dev`          | сервер розробки Vite                         |
| `npm run build`        | `tsc -b` (перевірка типів) + збірка в `dist` |
| `npm run lint`         | ESLint                                       |
| `npm run format:check` | перевірка форматування Prettier              |
| `npm test`             | тести Vitest + React Testing Library         |

Змінна оточення (необовʼязкова, див. `.env.example`): `VITE_API_URL` — базова адреса API, за замовчуванням `https://dummyjson.com`. API публічний, секретних ключів у клієнті немає.

## Технології

React 19 · Vite 8 · TypeScript (strict) · React Router 8 · TanStack Query 5 · Zustand 5 · React Hook Form 7 + Zod 4 · Vitest 5 + React Testing Library · ESLint + Prettier.

> TypeScript у проєкті — 6.0, а не 7: `typescript-eslint` (лінтер з правилами, що перевіряють типи) поки підтримує TypeScript лише до 6.0. Режим `strict: true` і всі вимоги рівня A від цього не змінюються.

## Структура

```
src/
  api/          модуль API: fetch-клієнт, products, carts, типи відповідей
  queries/      хуки TanStack Query: ключі, запити, мутація замовлення
  store/        Zustand: кошик і історія замовлень
  hooks/        власні хуки: useDocumentTitle, useCatalogParams, useDebouncedValue
  components/   презентаційні компоненти (ProductGrid, ProductCard, Header, …)
  features/     checkout: схема Zod і форма React Hook Form
  pages/        сторінки-контейнери маршрутів + їхні тести
  routes.tsx    опис маршрутів
  test/         налаштування тестів, фікстури, мок API
```

## Маршрути

| Шлях            | Сторінка                                     |
| --------------- | -------------------------------------------- |
| `/`             | каталог (`?q=&category=&sort=&page=`)        |
| `/products/:id` | сторінка товару (параметр маршруту)          |
| `/cart`         | кошик                                        |
| `/checkout`     | оформлення замовлення (окремий чанк, `lazy`) |
| `/orders`       | мої замовлення                               |
| `*`             | 404                                          |

`vercel.json` переписує всі шляхи на `index.html`, щоб пряме посилання на внутрішню сторінку не давало 404 після оновлення.

## Дерево компонентів

```mermaid
flowchart TD
  App["RouterProvider + QueryClientProvider"] --> Layout
  Layout --> Header
  Header --> CartLink
  Layout --> Outlet{{"Outlet (маршрути)"}}

  Outlet --> CatalogPage
  CatalogPage --> CatalogToolbar
  CatalogPage --> ProductGrid
  ProductGrid --> ProductCard["ProductCard × N"]
  ProductCard --> Price
  ProductCard --> Rating
  CatalogPage --> Pagination
  CatalogPage --> StatusViews["LoadingState / ErrorState / EmptyState"]

  Outlet --> ProductPage
  ProductPage --> ProductDetails
  ProductDetails --> QuantityStepper1["QuantityStepper"]

  Outlet --> CartPage
  CartPage --> QuantityStepper2["QuantityStepper × N"]

  Outlet --> CheckoutPage
  CheckoutPage --> CheckoutForm

  Outlet --> OrdersPage
  OrdersPage --> OrderCard["OrderCard × N"]

  Outlet --> NotFoundPage
```

## Потік даних

```mermaid
flowchart TD
  URL[("URL: ?q, category, sort, page")]
  Cart[("Zustand useCartStore: items")]
  Orders[("Zustand useOrdersStore: orders")]
  QC[("TanStack Query кеш: products, categories, orders")]
  API[["src/api → DummyJSON"]]

  URL -- "useCatalogParams" --> CatalogPage
  CatalogToolbar -- "onSearchTextChange (debounce) / onCategoryChange" --> URL
  CatalogPage -- "useProducts(params)" --> QC
  QC -- "queryFn + AbortSignal" --> API
  CatalogPage -- "props: products, onAddToCart" --> ProductGrid
  ProductGrid -- "props" --> ProductCard
  ProductCard -- "onAddToCart → addItem" --> Cart

  ProductPage -- "useParams → useProduct(id)" --> QC
  ProductPage -- "props: product, inCart" --> ProductDetails
  ProductDetails -- "onAddToCart(qty) → addItem" --> Cart

  Cart -- "selectTotalQuantity" --> CartLink
  Cart -- "items, setQuantity, removeItem" --> CartPage
  Cart -- "items" --> CheckoutPage

  CheckoutForm -- "onSubmit(values)" --> CheckoutPage
  CheckoutPage -- "useCreateOrder.mutate → POST /carts/add" --> QC
  QC -- "onSuccess: addOrder" --> Orders
  QC -- "onSuccess: invalidateQueries(orders)" --> QC
  CheckoutPage -- "onSuccess: clear" --> Cart

  Orders -- "orders" --> OrdersPage
  OrdersPage -- "useServerOrders" --> QC
```

- **Стан фільтрів** живе в URL: посиланням можна поділитися, «Назад» повертає попередній фільтр.
- **Спільний стан клієнта** (кошик, історія замовлень) — у Zustand. Його читають компоненти з різних гілок дерева: `CartLink` у шапці, `CartPage`, `CheckoutPage`, `ProductPage`.
- **Дані сервера** — у кеші TanStack Query, сам код запитів — у модулі `src/api`.

## Що зроблено на кожному рівні

### E

- Застосунок на Vite + React, компоненти отримують дані через пропси (`ProductCard`, `Price`, `QuantityStepper`, …).
- `useState` (поле пошуку, кількість, активне фото), `useEffect` з корисною роботою: `useDocumentTitle` змінює заголовок вкладки, `useDebouncedValue` відкладає запит пошуку.
- Обробники подій, списки зі стабільними ключами (`key={product.id}`), керовані поля (пошук, категорія, сортування).
- ESLint (`strictTypeChecked`, `react-hooks`) і Prettier: `npm run lint` і `npm run format:check` проходять.
- Дерево компонентів у Mermaid — вище.

### D

- React Router: 5 маршрутів, `products/:id` з параметром, маршрут 404 (`*`), `errorElement` для непередбачених помилок, `vercel.json` з rewrite.
- Публічний REST API DummyJSON: список (`/products`, `/products/search`, `/products/category/:slug`) і деталі (`/products/:id`).
- Усі запити — в модулі `src/api`; компоненти не викликають `fetch`.
- Стани завантаження, помилки з кнопкою «Спробувати ще раз» і порожнього результату на кожній сторінці з даними; 404 від API показує «Товар не знайдено».
- Скасування запитів: `AbortSignal` передається з `queryFn` у `fetch`, тож під час швидкої навігації застарілий запит скасовується й не перезаписує нові дані (на рівні D це робив `useEffect` з `AbortController`, на рівні A — TanStack Query).

### C

- Спільний стан кошика, який читають компоненти з різних гілок (на рівні B перенесено в Zustand).
- Власні хуки, що прибирають справжнє дублювання: `useDocumentTitle` (використовують усі 6 сторінок), `useCatalogParams` (читання й запис фільтрів у URL), `useDebouncedValue`.
- Форма оформлення на React Hook Form + Zod (`zodResolver`):
  - схема `checkoutSchema` з умовною перевіркою (адреса обовʼязкова лише для курʼєра), тип форми виводиться зі схеми;
  - помилки привʼязані до полів через `aria-invalid` і `aria-describedby`, фокус переходить на перше поле з помилкою;
  - надсилає `POST /carts/add`, показує успіх (номер і суму замовлення з відповіді сервера) і обробляє помилку сервера (`role="alert"`).
- DummyJSON лише імітує запис, тому після успішної відповіді застосунок сам додає замовлення в історію.
- Діаграма потоку даних — вище.

### B

- Спільний стан клієнта — у **Zustand** (`useCartStore`, `useOrdersStore`) з `persist` у `localStorage`. Компоненти підписуються селекторами на потрібну частину стану: `CartLink` — лише на кількість товарів, тож не рендериться, коли змінюється щось інше.
- Патерн **Container/Presentational** (обґрунтування нижче).

### A

- **TanStack Query** замінює власний код запитів: фабрика ключів `productKeys`, `queryOptions` для списку, деталей і категорій, `keepPreviousData` для пагінації без мерехтіння; мутація `useCreateOrder` для форми рівня C з `invalidateQueries({ queryKey: ['orders'] })` після успіху.
- Мемоізація, підтверджена вимірюванням React Profiler (нижче).
- Тести на Vitest і React Testing Library: 27 тестів у 7 файлах, `npm test` проходить.
- TypeScript зі `strict: true` (і `noUncheckedIndexedAccess`), без `any` (правило `@typescript-eslint/no-explicit-any`); типізовано пропси, стан стору й відповіді API; `tsc -b` у `npm run build` проходить без помилок.

## Патерн: Container/Presentational

**Проблема.** Сторінка каталогу робить багато речей одночасно: читає фільтри з URL, робить запити, відкладає пошук, працює з кошиком, обирає стан (завантаження/помилка/порожньо). Якби все це жило в одному компоненті разом із розміткою карток, його не можна було б ні перевикористати, ні протестувати без мережі й роутера, ні оптимізувати.

**Рішення.** Сторінки в `src/pages` — контейнери: вони знають, _звідки_ дані (URL, TanStack Query, Zustand). Компоненти `ProductGrid`, `ProductCard`, `CatalogToolbar`, `Pagination`, `ProductDetails` — презентаційні: отримують усе через пропси й лише малюють.

**Чим краще за простий підхід:**

1. **Мемоізація стала можливою.** `ProductGrid` залежить лише від `products` і `onAddToCart`, тому `React.memo` відсікає його перерендери під час введення в пошук (див. Profiler). У «товстому» компоненті сітка рендерилася б разом із полем пошуку.
2. **Перевикористання.** `ProductDetails` не знає про маршрут і запит — його можна показати, наприклад, у модальному вікні швидкого перегляду.
3. **Тестування.** Презентаційні компоненти тестуються простим рендером із пропсами, а контейнери — з підміненим API.

Власні хуки (рівень C) прибирають дублювання логіки, а патерн розділяє відповідальність між компонентами — це різні речі, тож патерн тут не «заради оцінки».

## Вимірювання в React Profiler

**Проблема.** Поле пошуку — кероване, тому кожне натискання клавіші оновлює стан `CatalogPage`. Без мемоізації разом зі сторінкою перерендерювалися `ProductGrid` і всі 12 `ProductCard` (з `Price` і `Rating`), хоча товари не змінювалися — запит іде лише після паузи (debounce).

**Виправлення.**

- `ProductGrid` і `ProductCard` обгорнуто в `React.memo`;
- обробник `onAddToCart` стабілізовано через `useCallback` (інакше нова функція на кожен рендер ламала б `memo`);
- масив `products` і так стабільний: TanStack Query повертає те саме посилання, поки дані не змінилися.

**Як виміряно.** Тест `src/pages/CatalogPage.profiler.test.tsx` обгортає застосунок у `<Profiler>`, друкує в пошук «phone» (5 комітів) і рахує `actualDuration` (час рендеру того, що реально перерендерилось) і `baseDuration` (скільки коштував би рендер усього дерева без мемоізації). Три запуски «до» і три «після»:

| Вимірювання                                      | До (без memo/useCallback) | Після      |
| ------------------------------------------------ | ------------------------- | ---------- |
| `actualDuration` на одне натискання (середнє)    | 3,7–5,3 мс                | 0,6–0,8 мс |
| частка дерева, що перерендерилась                | 27–30 %                   | 3–5 %      |
| `ProductGrid` + `ProductCard` на одне натискання | 1 + 12 рендерів           | 0          |

Тест падає, якщо частка перевищує 15 %, тож регресію буде помічено. Ці ж кроки повторюються в React DevTools → Profiler: запис, введення «phone» у пошук, стоп — до виправлення в кожному коміті підсвічено `ProductGrid` і картки, після — «Did not render».

<!-- Сюди можна додати знімки екрана DevTools Profiler «до» й «після»: docs/profiler-before.png, docs/profiler-after.png -->

## Доступність (axe)

- Автоматична перевірка: `src/a11y.test.tsx` запускає **axe-core** на кожному маршруті (каталог, товар, кошик, оформлення з помилками валідації, замовлення, 404) — **0 порушень**.
- jsdom не обчислює кольори, тому контраст перевірено окремо: основний текст 15:1, приглушений текст `#5e5850` на фоні — 6,4:1, текст кнопок 7,5:1, помилки 6,3:1 (усе ≥ 4,5:1, WCAG AA).
- Розширення **axe DevTools** на опублікованому застосунку: <!-- TODO: пройти всі маршрути розширенням і вписати результат + знімок екрана -->
- Клавіатура: посилання «Перейти до вмісту», видимий фокус на всіх елементах, увесь сценарій «знайти товар → додати в кошик → оформити замовлення» проходиться лише клавіатурою. Поле пошуку має `role="search"`, лічильник кошика озвучується текстом, повідомлення про успіх і помилки — через `role="status"` / `role="alert"`.

## Тести

```bash
npm test
```

| Файл                                  | Що перевіряє                                                                           |
| ------------------------------------- | -------------------------------------------------------------------------------------- |
| `store/cartStore.test.ts`             | додавання, обмеження складом, суми зі знижками, видалення                              |
| `checkoutSchema.test.ts`              | схема Zod: формати, умовна адреса, згода                                               |
| `pages/CatalogPage.test.tsx`          | завантаження → список, помилка → повтор, порожній стан, debounce пошуку, кошик у шапці |
| `pages/ProductPage.test.tsx`          | запит за `:id`, додавання кількості, 404 від API, маршрут 404                          |
| `pages/CheckoutPage.test.tsx`         | помилки біля полів і фокус, тіло `POST /carts/add`, успіх, помилка сервера             |
| `pages/CatalogPage.profiler.test.tsx` | вимірювання Profiler (див. вище)                                                       |
| `a11y.test.tsx`                       | axe-core на всіх маршрутах                                                             |

API підмінено через `vi.stubGlobal('fetch', …)` (`src/test/utils.tsx`), тож тести не ходять у мережу.

## Використання AI

Відповідно до політики курсу: код застосунку, тести й цей README згенеровано за допомогою **Claude (Anthropic)** на основі умови завдання. <!-- TODO: допишіть, що ви перевіряли й змінювали самостійно -->
