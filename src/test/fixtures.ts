import type { Cart, Category, Product, ProductsResponse } from '../api/types';

export function makeProduct(overrides: Partial<Product> = {}): Product {
  const id = overrides.id ?? 1;
  return {
    id,
    title: `Товар ${id}`,
    description: 'Опис товару',
    category: 'smartphones',
    price: 100,
    discountPercentage: 10,
    rating: 4.5,
    stock: 5,
    brand: 'Brand',
    thumbnail: `https://example.com/${id}.png`,
    images: [`https://example.com/${id}-1.png`, `https://example.com/${id}-2.png`],
    reviews: [
      { rating: 5, comment: 'Чудово', date: '2025-01-01T10:00:00.000Z', reviewerName: 'Олена' },
    ],
    ...overrides,
  };
}

export const products: Product[] = [
  makeProduct({ id: 1, title: 'iPhone 15', price: 999 }),
  makeProduct({ id: 2, title: 'Galaxy S24', price: 899 }),
  makeProduct({ id: 3, title: 'Pixel 9', price: 799, stock: 0 }),
];

export const productsResponse = (list: Product[] = products): ProductsResponse => ({
  products: list,
  total: list.length,
  skip: 0,
  limit: 12,
});

export const categories: Category[] = [
  {
    slug: 'smartphones',
    name: 'Smartphones',
    url: 'https://dummyjson.com/products/category/smartphones',
  },
  { slug: 'laptops', name: 'Laptops', url: 'https://dummyjson.com/products/category/laptops' },
];

export const createdCart: Cart = {
  id: 51,
  userId: 5,
  products: [
    {
      id: 1,
      title: 'iPhone 15',
      price: 999,
      quantity: 2,
      total: 1998,
      discountPercentage: 10,
      discountedPrice: 1798.2,
      thumbnail: 'https://example.com/1.png',
    },
  ],
  total: 1998,
  discountedTotal: 1798.2,
  totalProducts: 1,
  totalQuantity: 2,
};
