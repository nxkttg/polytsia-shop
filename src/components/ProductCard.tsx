import { memo } from 'react';
import { Link } from 'react-router';
import type { Product } from '../api/types';
import { Price } from './Price';
import { Rating } from './Rating';

export interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

/**
 * Презентаційний компонент: лише пропси, без запитів і стору.
 * React.memo — картка не перерендерюється, поки її product і onAddToCart
 * ті самі (див. README, розділ про React Profiler).
 */
export const ProductCard = memo(function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const outOfStock = product.stock <= 0;
  const titleId = `product-${product.id}-title`;

  return (
    <article className="card" aria-labelledby={titleId}>
      <img
        className="card__image"
        src={product.thumbnail}
        alt=""
        width={300}
        height={300}
        loading="lazy"
      />
      <div className="card__body">
        <p className="card__category">{product.category.replace(/-/g, ' ')}</p>
        <h2 className="card__title" id={titleId}>
          <Link to={`/products/${product.id}`} className="card__link">
            {product.title}
          </Link>
        </h2>
        <Rating value={product.rating} />
        <Price price={product.price} discountPercentage={product.discountPercentage} />
        <button
          type="button"
          className="button button--block"
          disabled={outOfStock}
          onClick={() => {
            onAddToCart(product);
          }}
          aria-label={
            outOfStock ? `${product.title}: немає в наявності` : `Додати ${product.title} у кошик`
          }
        >
          {outOfStock ? 'Немає в наявності' : 'У кошик'}
        </button>
      </div>
    </article>
  );
});
