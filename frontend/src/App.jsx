import { useState, useEffect } from 'react';
import { Routes, Route, Outlet, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import AboutUs from './pages/AboutUs';
import AdminDashboard from './pages/AdminDashboard';
import LoginPage from '../Pages/AuthPages';
import BookingPages from '../Pages/BookingPages';
import MenuReqestPages from '../Pages/MenuReqestPages';
import ContactPages from '../Pages/ContactPages';
import SalesPages from '../Pages/SalesPages';
import HousekeepingPage from '../Pages/HouseKeepingPages';
import InventoryPage from '../Pages/InventoryPages';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthApi from '../Api/AuthApi';

const PublicLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

const AdminRoute = ({ token, user, children }) => {
  if (!token || !user) return <Navigate to="/login" />;
  if (user.role !== 'SUPER_ADMIN' && user.role !== 'MANAGER') return <Navigate to="/" />;
  return children;
};

const EmployeeRoute = ({ token, user, children }) => {
  if (!token || !user) return <Navigate to="/login" />;
  if (!['WAITER', 'CHEF', 'CASHIER'].includes(user.role)) return <Navigate to="/" />;
  return children;
};

const App = () => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('token') || null;
  });

  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('user');
      setUser(saved ? JSON.parse(saved) : null);
      setToken(localStorage.getItem('token') || null);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('auth-change', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('auth-change', handleStorageChange);
    };
  }, []);

  const handleLogout = async () => {
    const currentToken = token || localStorage.getItem('token');
    const currentRefreshToken = localStorage.getItem('refreshToken');
    try {
      if (currentToken || currentRefreshToken) {
        await AuthApi.logoutUser(currentToken, currentRefreshToken);
      }
    } catch {
      // Clear local session even if server logout request fails
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      window.dispatchEvent(new Event('auth-change'));
    }
  };

  return (
    <Routes>
      {/* Public Pages with Navbar and Footer */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/booking" element={token ? <BookingPages.BookingPage token={token} /> : <Navigate to="/login" />} />
        <Route path="/menu" element={<MenuReqestPages.MenuPage token={token} />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactPages.ContactUsPage />} />
        <Route path="/my-bookings" element={token ? <BookingPages.MyBookingsPage token={token} /> : <Navigate to="/login" />} />
      </Route>

      {/* Auth and Dashboards */}
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/admin"
        element={
          <AdminRoute token={token} user={user}>
            <AdminDashboard token={token} onLogout={handleLogout} />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/housekeeping"
        element={
          <AdminRoute token={token} user={user}>
            <HousekeepingPage token={token} />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/inventory"
        element={
          <AdminRoute token={token} user={user}>
            <InventoryPage token={token} />
          </AdminRoute>
        }
      />

      <Route
        path="/employee"
        element={
          <EmployeeRoute token={token} user={user}>
            <SalesPages.EmployeeSalesPage token={token} onLogout={handleLogout} />
          </EmployeeRoute>
        }
      />
    </Routes>
  );
};

export default App;
