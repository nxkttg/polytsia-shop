import { Link } from 'react-router';
import { DEMO_USER_ID } from '../api/carts';
import type { Cart } from '../api/types';
import { EmptyState, ErrorState, LoadingState } from '../components/StatusViews';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useServerOrders } from '../queries/orders';
import { useOrdersStore } from '../store/ordersStore';
import { formatDateTime, formatPrice, pluralizeItems } from '../utils/format';

function OrderCard({ cart, placedAt }: { cart: Cart; placedAt?: string }) {
  return (
    <li className="order">
      <div className="order__head">
        <h3>Замовлення №{cart.id}</h3>
        {placedAt && (
          <time className="muted" dateTime={placedAt}>
            {formatDateTime(placedAt)}
          </time>
        )}
      </div>
      <ul className="order__lines">
        {cart.products.map((line) => (
          <li key={line.id}>
            <Link to={`/products/${line.id}`}>{line.title}</Link> × {line.quantity}
          </li>
        ))}
      </ul>
      <p>
        {pluralizeItems(cart.totalQuantity)} · <strong>{formatPrice(cart.discountedTotal)}</strong>
      </p>
    </li>
  );
}

export function OrdersPage() {
  useDocumentTitle('Мої замовлення');
  const localOrders = useOrdersStore((s) => s.orders);
  const serverOrders = useServerOrders();

  return (
    <section aria-labelledby="orders-title">
      <h1 id="orders-title">Мої замовлення</h1>

      <h2>Оформлені в цьому браузері</h2>
      {localOrders.length === 0 ? (
        <EmptyState title="Ви ще нічого не замовляли">
          <Link to="/" className="button">
            До каталогу
          </Link>
        </EmptyState>
      ) : (
        <ul className="orders">
          {localOrders.map((order) => (
            <OrderCard key={order.placedAt} cart={order.cart} placedAt={order.placedAt} />
          ))}
        </ul>
      )}

      <h2>Історія демо-акаунта на сервері</h2>
      <p className="muted">
        Ці замовлення повертає DummyJSON (GET /carts/user/{DEMO_USER_ID}). Сервер лише імітує запис,
        тому нових замовлень тут немає — вони зберігаються в блоці вище.
      </p>
      {serverOrders.isPending ? (
        <LoadingState label="Завантажуємо історію…" />
      ) : serverOrders.isError ? (
        <ErrorState
          title="Не вдалося завантажити історію"
          error={serverOrders.error}
          onRetry={() => void serverOrders.refetch()}
        />
      ) : serverOrders.data.carts.length === 0 ? (
        <EmptyState title="Історія порожня" />
      ) : (
        <ul className="orders">
          {serverOrders.data.carts.map((cart) => (
            <OrderCard key={cart.id} cart={cart} />
          ))}
        </ul>
      )}
    </section>
  );
}
