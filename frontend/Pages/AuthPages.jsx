import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthApi from '../Api/AuthApi';

const LoginPage = () => {
  const [view, setView] = useState('login'); // 'login', 'register', 'forgot', 'reset'
  const navigate = useNavigate();

  // Common fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  // Reset fields
  const [resetToken, setResetToken] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLoginSuccess = (userData, userToken, userRefreshToken) => {
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', userToken);
    if (userRefreshToken) {
      localStorage.setItem('refreshToken', userRefreshToken);
    }
    window.dispatchEvent(new Event('auth-change'));

    if (userData.role === 'SUPER_ADMIN' || userData.role === 'MANAGER') {
      navigate('/admin');
    } else if (['WAITER', 'CHEF', 'CASHIER'].includes(userData.role)) {
      navigate('/employee');
    } else {
      navigate('/');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (view === 'login') {
        const data = await AuthApi.loginUser({ email, password });
        handleLoginSuccess(data.user, data.token, data.refreshToken);
      } else if (view === 'register') {
        const data = await AuthApi.registerUser({
          name,
          email,
          phone,
          password,
          role: isAdmin ? 'SUPER_ADMIN' : 'USER',
        });
        handleLoginSuccess(data.user, data.token, data.refreshToken);
      } else if (view === 'forgot') {
        const data = await AuthApi.forgotPassword(email);
        setView('reset');
        setSuccess(`MOCK EMAIL: Your reset token is: ${data.resetToken}`);
      } else if (view === 'reset') {
        await AuthApi.resetPassword({ token: resetToken, newPassword: password });
        setView('login');
        setSuccess('Password reset successfully! Please log in with your new password.');
        setPassword('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    switch (view) {
      case 'login':
        return 'Sign in to your account';
      case 'register':
        return 'Create a new account';
      case 'forgot':
        return 'Reset your password';
      case 'reset':
        return 'Enter new password';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <button
          onClick={() => navigate('/')}
          className="mb-4 flex items-center text-blue-600 hover:text-blue-800 transition-colors font-medium"
        >
          <svg className="w-5 h-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Home
        </button>
        <h2 className="text-center text-3xl font-extrabold text-gray-900">{getTitle()}</h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {view === 'register' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
              </>
            )}

            {(view === 'login' || view === 'register' || view === 'forgot') && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Email address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            )}

            {view === 'reset' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Reset Token</label>
                <input
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Paste token here"
                />
              </div>
            )}

            {(view === 'login' || view === 'register' || view === 'reset') && (
              <div>
                <div className="flex justify-between items-center">
                  <label className="block text-sm font-medium text-gray-700">
                    {view === 'reset' ? 'New Password' : 'Password'}
                  </label>
                  {view === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setView('forgot');
                        setError('');
                        setSuccess('');
                      }}
                      className="text-sm font-medium text-blue-600 hover:text-blue-500"
                    >
                      Forgot your password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            )}

            {view === 'register' && (
              <div className="flex items-center">
                <input
                  id="admin-checkbox"
                  type="checkbox"
                  checked={isAdmin}
                  onChange={(e) => setIsAdmin(e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="admin-checkbox" className="ml-2 block text-sm text-gray-900">
                  Register as Super Admin (For testing)
                </label>
              </div>
            )}

            {error && <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}

            {success && (
              <div className="text-sm text-green-700 bg-green-50 p-3 rounded break-all">{success}</div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                {loading
                  ? 'Processing...'
                  : view === 'login'
                  ? 'Sign in'
                  : view === 'register'
                  ? 'Register'
                  : view === 'forgot'
                  ? 'Send Reset Link'
                  : 'Reset Password'}
              </button>
            </div>

            {(view === 'forgot' || view === 'reset') && (
              <div className="mt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setView('login');
                    setError('');
                    setSuccess('');
                  }}
                  className="text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                  Back to login
                </button>
              </div>
            )}
          </form>

          {(view === 'login' || view === 'register') && (
            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Or</span>
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={() => {
                    setView(view === 'login' ? 'register' : 'login');
                    setError('');
                    setSuccess('');
                  }}
                  className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                >
                  {view === 'login' ? 'Create new account' : 'Sign in to existing account'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

