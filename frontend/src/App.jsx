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

const readStoredUser = () => {
  try {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const App = () => {
  const [user, setUser] = useState(readStoredUser);

  const token = Boolean(user);

  const [isSyncingUser, setIsSyncingUser] = useState(() => {
    const savedUser = readStoredUser();
    return Boolean(savedUser && !Array.isArray(savedUser.permissions));
  });

  useEffect(() => {
    if (!token) return;
    let isMounted = true;
    permissionApi
      .syncCurrentUser(true)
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
      setUser(readStoredUser());
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('auth-change', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('auth-change', handleStorageChange);
    };
  }, []);

  const handleLogout = async () => {
    try {
      if (user) {
        await AuthApi.logoutUser();
      }
    } catch {
      // Clear local session even if server logout request fails
    } finally {
      setUser(null);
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
      <Route path="/login" element={<LoginPage key="login" initialView="login" />} />
      <Route path="/forgot-password" element={<LoginPage key="forgot" initialView="forgot" />} />
      <Route path="/reset-password" element={<LoginPage key="reset" initialView="reset" />} />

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
