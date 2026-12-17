import { discountedPrice, formatPrice } from '../utils/format';

interface PriceProps {
  price: number;
  discountPercentage: number;
  size?: 'md' | 'lg';
}

export function Price({ price, discountPercentage, size = 'md' }: PriceProps) {
  const hasDiscount = discountPercentage >= 1;
  const final = discountedPrice(price, discountPercentage);

  return (
    <p className={`price price--${size}`}>
      <span className="price__current">{formatPrice(hasDiscount ? final : price)}</span>
      {hasDiscount && (
        <>
          <s className="price__old">
            <span className="visually-hidden">Стара ціна: </span>
            {formatPrice(price)}
          </s>
          <span className="price__badge">−{Math.round(discountPercentage)}%</span>
        </>
      )}
    </p>
  );
}
