import { NavLink } from 'react-router';
import { selectTotalQuantity, useCartStore } from '../store/cartStore';

function CartLink() {
  // Підписка лише на число: Header не рендериться, коли змінюється щось інше в кошику.
  const count = useCartStore(selectTotalQuantity);

  return (
    <NavLink to="/cart" className="nav__link nav__cart">
      Кошик
      <span className="badge" aria-hidden="true">
        {count}
      </span>
      <span className="visually-hidden">, товарів: {count}</span>
    </NavLink>
  );
}

export function Header() {
  return (
    <header className="header">
      <div className="container header__inner">
        <NavLink to="/" className="logo" aria-label="Полиця — на головну">
          <span aria-hidden="true">▦</span> Полиця
        </NavLink>
        <nav aria-label="Основна навігація">
          <ul className="nav">
            <li>
              <NavLink to="/" end className="nav__link">
                Каталог
              </NavLink>
            </li>
            <li>
              <NavLink to="/orders" className="nav__link">
                Замовлення
              </NavLink>
            </li>
            <li>
              <CartLink />
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
