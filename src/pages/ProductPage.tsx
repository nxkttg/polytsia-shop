import { Link, useParams } from 'react-router';
import { ApiError } from '../api/client';
import { ProductDetails } from '../components/ProductDetails';
import { EmptyState, ErrorState, LoadingState } from '../components/StatusViews';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useProduct } from '../queries/products';
import { selectQuantityOf, useCartStore } from '../store/cartStore';

/** Контейнер сторінки товару: параметр маршруту → запит → презентаційний ProductDetails. */
export function ProductPage() {
  const { id } = useParams();
  const productId = Number(id);
  const isValidId = Number.isInteger(productId) && productId > 0;

  const product = useProduct(productId);
  const inCart = useCartStore(selectQuantityOf(productId));
  const addItem = useCartStore((s) => s.addItem);
  useDocumentTitle(product.data?.title ?? 'Товар');

  const back = (
    <Link to="/" className="back-link">
      ← До каталогу
    </Link>
  );

  if (!isValidId || (product.error instanceof ApiError && product.error.status === 404)) {
    return (
      <>
        {back}
        <EmptyState title="Товар не знайдено">
          <p>Можливо, посилання застаріло або містить помилку.</p>
        </EmptyState>
      </>
    );
  }

  if (product.isPending) return <LoadingState label="Завантажуємо товар…" />;

  if (product.isError) {
    return (
      <>
        {back}
        <ErrorState
          title="Не вдалося завантажити товар"
          error={product.error}
          onRetry={() => void product.refetch()}
        />
      </>
    );
  }

  return (
    <>
      {back}
      <ProductDetails
        key={product.data.id}
        product={product.data}
        inCart={inCart}
        onAddToCart={(quantity) => {
          addItem(product.data, quantity);
        }}
      />
    </>
  );
}
