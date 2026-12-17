import { memo } from 'react';
import type { Product } from '../api/types';
import { ProductCard } from './ProductCard';

export interface ProductGridProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
}

/**
 * Презентаційна сітка товарів (патерн Container/Presentational).
 * Обгорнута в memo: введення в пошук перерендерює CatalogPage,
 * але сітка з тими самими пропсами більше не рендериться повторно.
 */
export const ProductGrid = memo(function ProductGrid({ products, onAddToCart }: ProductGridProps) {
  return (
    <ul className="grid" aria-label="Товари">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} onAddToCart={onAddToCart} />
        </li>
      ))}
    </ul>
  );
});
