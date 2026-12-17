import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { DEMO_USER_ID } from '../api/carts';
import { EmptyState } from '../components/StatusViews';
import { CheckoutForm } from '../features/checkout/CheckoutForm';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useCreateOrder } from '../queries/orders';
import { selectTotalPrice, unitPrice, useCartStore } from '../store/cartStore';
import { formatPrice, pluralizeItems } from '../utils/format';

export function CheckoutPage() {
  useDocumentTitle('Оформлення замовлення');
  const items = useCartStore((s) => s.items);
  const totalPrice = useCartStore(selectTotalPrice);
  const clearCart = useCartStore((s) => s.clear);
  const createOrder = useCreateOrder();
  const successRef = useRef<HTMLDivElement>(null);

  // Після успіху переводимо фокус на повідомлення, щоб його почув і скрінрідер.
  useEffect(() => {
    if (createOrder.isSuccess) successRef.current?.focus();
  }, [createOrder.isSuccess]);

  if (createOrder.isSuccess) {
    const order = createOrder.data;
    return (
      <div className="success" ref={successRef} tabIndex={-1} role="status">
        <h1>Дякуємо! Замовлення №{order.id} оформлено</h1>
        <p>
          {pluralizeItems(order.totalQuantity)} на суму{' '}
          <strong>{formatPrice(order.discountedTotal)}</strong>
          {order.discountedTotal < order.total && <> (без знижок — {formatPrice(order.total)})</>}.
        </p>
        <p className="actions">
          <Link to="/orders" className="button">
            Мої замовлення
          </Link>
          <Link to="/" className="button button--ghost">
            Повернутися до каталогу
          </Link>
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <>
        <h1>Оформлення замовлення</h1>
        <EmptyState title="Кошик порожній">
          <p>Щоб оформити замовлення, спершу додайте товари.</p>
          <Link to="/" className="button">
            До каталогу
          </Link>
        </EmptyState>
      </>
    );
  }

  return (
    <section aria-labelledby="checkout-title">
      <h1 id="checkout-title">Оформлення замовлення</h1>
      <div className="cart-layout">
        <CheckoutForm
          isSubmitting={createOrder.isPending}
          serverError={createOrder.error ? createOrder.error.message : null}
          onSubmit={() => {
            createOrder.mutate(
              {
                userId: DEMO_USER_ID,
                products: items.map(({ product, quantity }) => ({ id: product.id, quantity })),
              },
              { onSuccess: clearCart },
            );
          }}
        />
        <aside className="summary" aria-labelledby="order-summary-title">
          <h2 id="order-summary-title">Ваше замовлення</h2>
          <ul className="summary__list">
            {items.map(({ product, quantity }) => (
              <li key={product.id}>
                <span>
                  {product.title} × {quantity}
                </span>
                <span>{formatPrice(unitPrice(product) * quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="summary__total">
            Разом: <strong>{formatPrice(totalPrice)}</strong>
          </p>
        </aside>
      </div>
    </section>
  );
}
