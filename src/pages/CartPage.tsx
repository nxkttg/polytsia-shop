import { Link } from 'react-router';
import { Price } from '../components/Price';
import { QuantityStepper } from '../components/QuantityStepper';
import { EmptyState } from '../components/StatusViews';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { selectTotalPrice, selectTotalQuantity, unitPrice, useCartStore } from '../store/cartStore';
import { formatPrice, pluralizeItems } from '../utils/format';

export function CartPage() {
  useDocumentTitle('Кошик');
  const items = useCartStore((s) => s.items);
  const totalQuantity = useCartStore(selectTotalQuantity);
  const totalPrice = useCartStore(selectTotalPrice);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clear = useCartStore((s) => s.clear);

  if (items.length === 0) {
    return (
      <>
        <h1>Кошик</h1>
        <EmptyState title="Кошик порожній">
          <p>Додайте товари з каталогу — вони зʼявляться тут.</p>
          <Link to="/" className="button">
            До каталогу
          </Link>
        </EmptyState>
      </>
    );
  }

  return (
    <section aria-labelledby="cart-title">
      <div className="page-head">
        <h1 id="cart-title">Кошик</h1>
        <button type="button" className="button button--ghost" onClick={clear}>
          Очистити кошик
        </button>
      </div>

      <div className="cart-layout">
        <ul className="cart-list" aria-label="Товари в кошику">
          {items.map(({ product, quantity }) => (
            <li key={product.id} className="cart-item">
              <img src={product.thumbnail} alt="" width={96} height={96} />
              <div className="cart-item__info">
                <Link to={`/products/${product.id}`} className="cart-item__title">
                  {product.title}
                </Link>
                <p className="muted">{formatPrice(unitPrice(product))} за шт.</p>
              </div>
              <QuantityStepper
                label={`Кількість: ${product.title}`}
                value={quantity}
                max={product.stock}
                onChange={(value) => {
                  setQuantity(product.id, value);
                }}
              />
              <p className="cart-item__total">{formatPrice(unitPrice(product) * quantity)}</p>
              <button
                type="button"
                className="button button--ghost"
                onClick={() => {
                  removeItem(product.id);
                }}
                aria-label={`Видалити ${product.title} з кошика`}
              >
                Видалити
              </button>
            </li>
          ))}
        </ul>

        <aside className="summary" aria-labelledby="summary-title">
          <h2 id="summary-title">Разом</h2>
          <p>{pluralizeItems(totalQuantity)}</p>
          <Price price={totalPrice} discountPercentage={0} size="lg" />
          <p className="muted">Ціни вказано з урахуванням знижок.</p>
          <Link to="/checkout" className="button button--block">
            Оформити замовлення
          </Link>
        </aside>
      </div>
    </section>
  );
}
