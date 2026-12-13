import { useState, useEffect } from 'react';
import { Routes, Route, Outlet, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import AboutUs from './pages/AboutUs';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';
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
import permissionApi from '../permission/permissionApi';
import permissionConfig from '../permission/permissionConfig';
import PermissionRoute from '../permission/PermissionRoute';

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

const App = () => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('token') || null;
  });

  const [isSyncingUser, setIsSyncingUser] = useState(() => {
    try {
      const savedToken = localStorage.getItem('token');
      const savedUser = JSON.parse(localStorage.getItem('user') || 'null');
      return Boolean(savedToken && savedUser && !Array.isArray(savedUser.permissions));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!token) return;
    let isMounted = true;
    permissionApi
      .syncCurrentUser(token)
      .then((freshUser) => {
        if (isMounted && freshUser) {
          setUser(freshUser);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setIsSyncingUser(false);
      });
    return () => {
      isMounted = false;
    };
  }, [token]);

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
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Auth and Dashboards */}
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/admin"
        element={
          <PermissionRoute token={token} user={user} allowedRoles={permissionConfig.ADMIN_ROLES}>
            <AdminDashboard token={token} user={user} onLogout={handleLogout} />
          </PermissionRoute>
        }
      />

      <Route
        path="/admin/housekeeping"
        element={
          <PermissionRoute
            token={token}
            user={user}
            permission="MANAGE_HOUSEKEEPING"
            isSyncing={isSyncingUser}
          >
            <HousekeepingPage token={token} />
          </PermissionRoute>
        }
      />

      <Route
        path="/admin/inventory"
        element={
          <PermissionRoute
            token={token}
            user={user}
            permission="MANAGE_INVENTORY"
            isSyncing={isSyncingUser}
          >
            <InventoryPage token={token} />
          </PermissionRoute>
        }
      />

      <Route
        path="/employee"
        element={
          <PermissionRoute token={token} user={user} allowedRoles={permissionConfig.EMPLOYEE_ROLES}>
            <SalesPages.EmployeeSalesPage token={token} onLogout={handleLogout} />
          </PermissionRoute>
        }
      />
    </Routes>
  );
};

export default App;
