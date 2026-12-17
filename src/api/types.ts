/** Типи відповідей DummyJSON (https://dummyjson.com/docs). */

export interface Review {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand?: string;
  thumbnail: string;
  images: string[];
  reviews?: Review[];
  warrantyInformation?: string;
  shippingInformation?: string;
  availabilityStatus?: string;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export interface Category {
  slug: string;
  name: string;
  url: string;
}

export interface CartLine {
  id: number;
  title: string;
  price: number;
  quantity: number;
  total: number;
  discountPercentage: number;
  /** POST /carts/add повертає discountedPrice, GET /carts — discountedTotal. */
  discountedPrice?: number;
  discountedTotal?: number;
  thumbnail: string;
}

export interface Cart {
  id: number;
  products: CartLine[];
  total: number;
  discountedTotal: number;
  userId: number;
  totalProducts: number;
  totalQuantity: number;
}

export interface CartsResponse {
  carts: Cart[];
  total: number;
  skip: number;
  limit: number;
}

export interface NewCartRequest {
  userId: number;
  products: { id: number; quantity: number }[];
}

export type SortOption = 'default' | 'price-asc' | 'price-desc' | 'rating-desc';

export interface ProductListParams {
  q: string;
  category: string;
  sort: SortOption;
  page: number;
  pageSize: number;
}
