import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Menu, X, User } from 'lucide-react';
import AuthApi from '../../Api/AuthApi';
import permissionConfig from '../../permission/permissionConfig';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const syncUser = () => {
      const savedUser = localStorage.getItem('user');
      setUser(savedUser ? JSON.parse(savedUser) : null);
    };

    syncUser();
    window.addEventListener('storage', syncUser);
    window.addEventListener('auth-change', syncUser);

    return () => {
      window.removeEventListener('storage', syncUser);
      window.removeEventListener('auth-change', syncUser);
    };
  }, []);

  const handleLogout = async () => {
    const currentToken = localStorage.getItem('token');
    const currentRefreshToken = localStorage.getItem('refreshToken');
    try {
      if (currentToken || currentRefreshToken) {
        await AuthApi.logoutUser(currentToken, currentRefreshToken);
      }
    } catch {
      // Clear local session even if server logout request fails
    } finally {
      setUser(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      window.dispatchEvent(new Event('auth-change'));
      navigate('/login');
    }
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Rooms & Booking', path: '/booking' },
    { name: 'Menu', path: '/menu' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <nav className="bg-white/90 backdrop-blur-md sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <span className="text-2xl font-bold text-blue-900 tracking-tight">SHEWA<span className="text-blue-600">HOTEL</span></span>
            </Link>
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex md:items-center md:space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                {link.name}
              </Link>
            ))}
            
            {user ? (
              <div className="flex items-center space-x-4 ml-6 border-l pl-6 border-gray-200">
                <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <User size={16} /> {user.name}
                </span>
                
                {user.role === permissionConfig.ROLES.USER && (
                  <Link to="/my-bookings" className="text-sm font-medium text-blue-600 hover:text-blue-800">
                    My Bookings
                  </Link>
                )}
                {permissionConfig.isAdminUser(user) && (
                  <Link to="/admin" className="text-sm font-medium text-purple-600 hover:text-purple-800">
                    Dashboard
                  </Link>
                )}
                {permissionConfig.isEmployeeUser(user) && (
                  <Link to="/employee" className="text-sm font-medium text-green-600 hover:text-green-800">
                    POS
                  </Link>
                )}
                
                <button
                  onClick={handleLogout}
                  className="bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-full text-sm font-medium transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4 ml-6 border-l pl-6 border-gray-200">
                <Link
                  to="/login"
                  className="bg-blue-600 text-white hover:bg-blue-700 px-6 py-2 rounded-full text-sm font-semibold shadow-md transition-all hover:shadow-lg"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-500 hover:text-gray-700 p-2"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-xl absolute w-full">
          <div className="px-4 pt-2 pb-6 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className="block px-3 py-3 rounded-md text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50"
              >
                {link.name}
              </Link>
            ))}
            
            <div className="pt-4 mt-4 border-t border-gray-200">
              {user ? (
                <div className="space-y-3">
                  <div className="px-3 text-sm font-medium text-gray-500">
                    Logged in as {user.name}
                  </div>
                  {user.role === permissionConfig.ROLES.USER && (
                    <Link to="/my-bookings" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-blue-600 hover:bg-blue-50 rounded-md">
                      My Bookings
                    </Link>
                  )}
                  {permissionConfig.isAdminUser(user) && (
                    <Link to="/admin" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-purple-600 hover:bg-purple-50 rounded-md">
                      Admin Dashboard
                    </Link>
                  )}
                  {permissionConfig.isEmployeeUser(user) && (
                    <Link to="/employee" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-green-600 hover:bg-green-50 rounded-md">
                      POS Dashboard
                    </Link>
                  )}
                  <button
                    onClick={() => { handleLogout(); setIsOpen(false); }}
                    className="w-full text-left px-3 py-3 text-base font-medium text-red-600 hover:bg-red-50 rounded-md"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="block w-full text-center mt-2 bg-blue-600 text-white px-4 py-3 rounded-md text-base font-medium shadow"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
