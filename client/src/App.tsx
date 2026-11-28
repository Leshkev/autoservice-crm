import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from './store/auth';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ClientsPage from './pages/ClientsPage';
import OrdersPage from './pages/OrdersPage';
import ServicesPage from './pages/ServicesPage';
import PartsPage from './pages/PartsPage';

function Protected({ children }: { children: JSX.Element }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { user, logout } = useAuth();

  return (
    <div className="layout">
      {user && (
        <nav className="sidebar">
          <h2>🔧 АвтоСервис CRM</h2>
          <Link to="/">Дашборд</Link>
          <Link to="/orders">Заявки</Link>
          <Link to="/clients">Клиенты</Link>
          <Link to="/services">Услуги</Link>
          <Link to="/parts">Склад</Link>
          <div className="sidebar-footer">
            {user.name} · <button onClick={logout}>Выйти</button>
          </div>
        </nav>
      )}
      <main className="content">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Protected><DashboardPage /></Protected>} />
          <Route path="/orders" element={<Protected><OrdersPage /></Protected>} />
          <Route path="/clients" element={<Protected><ClientsPage /></Protected>} />
          <Route path="/services" element={<Protected><ServicesPage /></Protected>} />
          <Route path="/parts" element={<Protected><PartsPage /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
