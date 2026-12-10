import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Header from './components/Header.jsx';
import LoginPage from './pages/LoginPage.jsx';
import TripsPage from './pages/TripsPage.jsx';
import TripDetailPage from './pages/TripDetailPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

function RequireAuth({ children }) {
  const { user, checking } = useAuth();
  if (checking) return <p className="status" role="status">Loading…</p>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { user, checking } = useAuth();

  return (
    <>
      <a href="#main" className="skip-link">Skip to main content</a>
      <Header />
      <main id="main" className="container" tabIndex={-1}>
        <Routes>
          <Route
            path="/login"
            element={!checking && user ? <Navigate to="/" replace /> : <LoginPage />}
          />
          <Route path="/" element={<RequireAuth><TripsPage /></RequireAuth>} />
          <Route path="/trips/:id" element={<RequireAuth><TripDetailPage /></RequireAuth>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <p>
          Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo.com</a>
        </p>
      </footer>
    </>
  );
}
