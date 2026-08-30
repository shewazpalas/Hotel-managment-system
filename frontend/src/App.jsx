import { useState } from 'react';
import Home from './pages/Home';
import Booking from './pages/Booking';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';

const App = () => {
  const [currentPage, setCurrentPage] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed.role === 'SUPER_ADMIN' || parsed.role === 'MANAGER') return 'admin';
        if (['WAITER', 'CHEF', 'CASHIER'].includes(parsed.role)) return 'employee';
      }
    } catch (e) {}
    return 'home';
  });
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => {
    return localStorage.getItem('token') || null;
  });

  const handleLogin = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', userToken);
    
    if (userData.role === 'SUPER_ADMIN' || userData.role === 'MANAGER') {
      setCurrentPage('admin');
    } else if (['WAITER', 'CHEF', 'CASHIER'].includes(userData.role)) {
      setCurrentPage('employee');
    } else {
      setCurrentPage('home');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setCurrentPage('home');
  };

  return (
    <>
      {/* Simple global nav bar for authentication state */}
      {currentPage !== 'admin' && currentPage !== 'employee' && currentPage !== 'login' && (
        <div className="absolute top-0 right-0 p-4 z-50">
          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-white font-medium bg-black/30 px-3 py-1 rounded-full">Hello, {user.name}</span>
              
              {(user.role === 'SUPER_ADMIN' || user.role === 'MANAGER') && (
                <button onClick={() => setCurrentPage('admin')} className="text-sm bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700">Admin Dashboard</button>
              )}
              {['WAITER', 'CHEF', 'CASHIER'].includes(user.role) && (
                <button onClick={() => setCurrentPage('employee')} className="text-sm bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700">POS Dashboard</button>
              )}

              <button onClick={handleLogout} className="text-sm bg-red-600 text-white px-4 py-2 rounded shadow hover:bg-red-700">Logout</button>
            </div>
          ) : (
            <button 
              onClick={() => setCurrentPage('login')}
              className="text-sm bg-white/20 backdrop-blur text-white border border-white/40 px-6 py-2 rounded-full hover:bg-white hover:text-blue-900 transition font-semibold"
            >
              Sign In
            </button>
          )}
        </div>
      )}

      {currentPage === 'home' && (
        <Home 
          onBookNow={() => {
            if (token) {
              setCurrentPage('booking');
            } else {
              setCurrentPage('login');
            }
          }} 
        />
      )}
      {currentPage === 'booking' && <Booking onBackHome={() => setCurrentPage('home')} token={token} />}
      {currentPage === 'login' && <Login onLogin={handleLogin} onBackHome={() => setCurrentPage('home')} />}
      {currentPage === 'admin' && <AdminDashboard token={token} onLogout={handleLogout} />}
      {currentPage === 'employee' && <EmployeeDashboard token={token} onLogout={handleLogout} />}
    </>
  );
}

export default App;
