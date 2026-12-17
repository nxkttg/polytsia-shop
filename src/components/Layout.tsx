import { Outlet, ScrollRestoration } from 'react-router';
import { Header } from './Header';

export function Layout() {
  return (
    <>
      <a href="#main" className="skip-link">
        Перейти до вмісту
      </a>
      <Header />
      <main id="main" className="container main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container">
          Навчальний проєкт · дані з{' '}
          <a href="https://dummyjson.com" target="_blank" rel="noreferrer">
            DummyJSON
          </a>
        </div>
      </footer>
      <ScrollRestoration />
    </>
  );
}
