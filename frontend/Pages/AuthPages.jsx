import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthApi from '../Api/AuthApi';

const LoginPage = ({ initialView = 'login' }) => {
  const [view, setView] = useState(initialView); // 'login', 'register', 'forgot', 'reset'
  const navigate = useNavigate();

  // Common fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  // Reset OTP fields
  const [otp, setOtp] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleLoginSuccess = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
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
        handleLoginSuccess(data.user);
      } else if (view === 'register') {
        const data = await AuthApi.registerUser({
          name,
          email,
          phone,
          password,
        });
        handleLoginSuccess(data.user);
      } else if (view === 'forgot') {
        const data = await AuthApi.forgotPassword(email.trim());
        setOtp('');
        setPassword('');
        setConfirmPassword('');
        setResendCooldown(30);
        setView('reset');
        setSuccess(data.message || 'Verification code sent to your email.');
      } else if (view === 'reset') {
        if (!/^\d{6}$/.test(otp)) {
          setError('Please enter the 6-digit verification code.');
          return;
        }
        if (password.length < 6) {
          setError('New password must be at least 6 characters.');
          return;
        }
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          return;
        }
        await AuthApi.resetPassword({
          email: email.trim(),
          otp,
          newPassword: password,
        });
        setOtp('');
        setPassword('');
        setConfirmPassword('');
        setResendCooldown(0);
        setView('login');
        setSuccess('Password reset successfully! Please sign in with your new password.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!email.trim() || resendCooldown > 0 || loading) return;
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const data = await AuthApi.forgotPassword(email.trim());
      setResendCooldown(30);
      setSuccess(data.message || 'A new 6-digit verification code has been sent.');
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
        return 'Forgot your password?';
      case 'reset':
        return 'Verify code & reset password';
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

            {view === 'reset' && (
              <div>
                <div className="flex justify-between items-center">
                  <label className="block text-sm font-medium text-gray-700">6-Digit Code</label>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={loading || resendCooldown > 0}
                    className="text-sm font-medium text-blue-600 hover:text-blue-500 disabled:text-gray-400"
                  >
                    {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
                  </button>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm tracking-[0.4em] text-center font-mono text-lg"
                  placeholder="000000"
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
                  minLength={view === 'reset' ? 6 : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            )}

            {view === 'reset' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Confirm New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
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
                  ? 'Send 6-Digit Code'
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

