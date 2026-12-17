import { useState } from 'react';
import type { Product } from '../api/types';
import { formatDateTime } from '../utils/format';
import { Price } from './Price';
import { QuantityStepper } from './QuantityStepper';
import { Rating } from './Rating';

interface ProductDetailsProps {
  product: Product;
  inCart: number;
  onAddToCart: (quantity: number) => void;
}

/** Презентаційний компонент сторінки товару. Дані й дія — з контейнера ProductPage. */
export function ProductDetails({ product, inCart, onAddToCart }: ProductDetailsProps) {
  const images = product.images.length > 0 ? product.images : [product.thumbnail];
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const available = Math.max(product.stock - inCart, 0);

  return (
    <article className="details">
      <div className="gallery">
        <img
          className="gallery__main"
          src={images[activeImage] ?? product.thumbnail}
          alt={`${product.title}, фото ${activeImage + 1} з ${images.length}`}
          width={600}
          height={600}
        />
        {images.length > 1 && (
          <ul className="gallery__thumbs" aria-label="Фото товару">
            {images.map((src, index) => (
              <li key={src}>
                <button
                  type="button"
                  className="gallery__thumb"
                  aria-pressed={index === activeImage}
                  aria-label={`Показати фото ${index + 1}`}
                  onClick={() => {
                    setActiveImage(index);
                  }}
                >
                  <img src={src} alt="" width={72} height={72} loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="details__info">
        <p className="card__category">
          {product.category.replace(/-/g, ' ')}
          {product.brand ? ` · ${product.brand}` : ''}
        </p>
        <h1>{product.title}</h1>
        <Rating value={product.rating} />
        <Price price={product.price} discountPercentage={product.discountPercentage} size="lg" />
        <p>{product.description}</p>

        <dl className="facts">
          <div>
            <dt>Наявність</dt>
            <dd>{product.stock > 0 ? `${product.stock} шт.` : 'немає'}</dd>
          </div>
          {product.warrantyInformation && (
            <div>
              <dt>Гарантія</dt>
              <dd>{product.warrantyInformation}</dd>
            </div>
          )}
          {product.shippingInformation && (
            <div>
              <dt>Доставка</dt>
              <dd>{product.shippingInformation}</dd>
            </div>
          )}
        </dl>

        {available > 0 ? (
          <div className="buy">
            <QuantityStepper
              label="Кількість"
              value={Math.min(quantity, available)}
              max={available}
              onChange={setQuantity}
            />
            <button
              type="button"
              className="button"
              onClick={() => {
                const amount = Math.min(quantity, available);
                onAddToCart(amount);
                setQuantity(1);
                setMessage(`Додано в кошик: ${amount} шт.`);
              }}
            >
              Додати в кошик
            </button>
          </div>
        ) : (
          <p className="muted">
            {inCart > 0
              ? 'Увесь доступний запас уже у вашому кошику.'
              : 'Товару немає в наявності.'}
          </p>
        )}
        <p className="success-text" role="status">
          {message}
          {inCart > 0 && !message ? `У кошику: ${inCart} шт.` : ''}
        </p>
      </div>

      {product.reviews && product.reviews.length > 0 && (
        <section className="reviews" aria-labelledby="reviews-title">
          <h2 id="reviews-title">Відгуки</h2>
          <ul>
            {product.reviews.map((review) => (
              <li key={`${review.reviewerName}-${review.date}`} className="review">
                <p>
                  <strong>{review.reviewerName}</strong> · <Rating value={review.rating} />
                </p>
                <p>{review.comment}</p>
                <p className="muted">
                  <time dateTime={review.date}>{formatDateTime(review.date)}</time>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
