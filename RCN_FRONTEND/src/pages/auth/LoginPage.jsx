import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Alert, Spinner } from '../../components/ui';
import { useForm } from '../../hooks';
import rcnLogo from '../../assets/images/rcn-logo.png';
import loginBg from '../../assets/images/login-bg.jpeg';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const { values, errors, handleChange, setErrors } = useForm({ email: '', password: '' });

  const validate = () => {
    const newErrors = {};
    if (!values.email) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
      newErrors.email = 'Enter a valid email address';
    if (!values.password) newErrors.password = 'Password is required';
    else if (values.password.length < 6)
      newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const user = await login(values.email, values.password);
      const returnPath = location.state?.from?.pathname || location.state?.from;
      if (returnPath) {
        navigate(returnPath, { replace: true });
      } else {
        const adminRoles = ['ADMIN', 'SUPER_ADMIN', 'PASTOR', 'DEPARTMENT_HEAD', 'WORKER'];
        navigate(adminRoles.includes(user.role) ? '/dashboard' : '/dashboard/profile', { replace: true });
      }
    } catch (err) {
      setApiError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    const creds = {
      admin:  { email: 'admin@church.org',      password: 'Password123!' },
      pastor: { email: 'pastor@church.org',      password: 'Password123!' },
      member: { email: 'alice@church.org',       password: 'Password123!' },
    };
    const c = creds[role];
    handleChange({ target: { name: 'email',    value: c.email    } });
    handleChange({ target: { name: 'password', value: c.password } });
  };

  return (
    <div className="min-h-dvh overflow-x-clip grid lg:grid-cols-2 bg-gray-50 dark:bg-[#0D1527]">
      {/* ── Left panel ── */}
      <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden">
        {/* Background photo */}
        <img
          src={loginBg}
          alt="Login Background"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Navy overlay, slightly darker at bottom */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#14213D]/70 via-[#14213D]/70 to-[#14213D]/90" />

        {/* logo */}
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-[#FAF8F2] p-2 shadow-lg flex items-center justify-center flex-shrink-0">
              <img
                src={rcnLogo}
                alt="Remnant Christian Network Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-white font-semibold text-lg">Remnant Christian Network</span>
          </Link>
        </div>

        {/* quote */}
        <div className="relative z-10 max-w-md">
          <blockquote className="text-white text-xl font-display italic leading-relaxed mb-3">
            "Praising God, and having favour with all the people. And the Lord added to the church daily such as should be saved."
          </blockquote>
          <p className="text-[#D4A84F] text-sm font-medium">— Acts 2:47 (KJV)</p>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex flex-col items-center justify-center px-4 sm:px-6 py-8 sm:py-12 md:px-12 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <div className="w-full max-w-md">

          {/* mobile logo */}
          <div className="flex items-center gap-3 mb-6 sm:mb-8 lg:hidden">
            <Link to="/" className="flex items-center gap-3 min-h-[44px]">
              <div className="w-10 h-10 rounded-full bg-accent-gradient flex items-center justify-center shadow-lg shrink-0">
                <span className="text-white font-bold text-sm">RCN</span>
              </div>
              <span className="font-semibold text-primary dark:text-white text-sm sm:text-base">Remnant Christian Network</span>
            </Link>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary dark:text-white mb-1">Welcome Back</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 sm:mb-8">Sign in to access your member portal</p>

          {/* demo credentials */}
          <div className="bg-[#FAF8F2] dark:bg-[#0D1527] border border-[#14213D]/10 dark:border-white/10 rounded-2xl p-4 mb-6">
            <p className="text-xs font-semibold text-[#14213D] dark:text-[#FAF8F2] mb-2.5">🔐 Demo Credentials (Development)</p>
            <div className="flex gap-2 flex-wrap">
              {['admin', 'pastor', 'member'].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => fillDemo(role)}
                  className="min-h-[44px] sm:min-h-0 text-xs px-3.5 py-2 sm:py-1.5 rounded-lg bg-[#D4A84F]/20 text-[#14213D] dark:text-[#FAF8F2] hover:bg-[#D4A84F]/30 transition-colors capitalize font-medium"
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {apiError && (
            <Alert type="error" className="mb-5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{apiError}</span>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={`input-base dark:bg-[#141F36] dark:border-white/10 dark:text-white placeholder:text-[#6B7280] dark:placeholder:text-[#6B7280] ${errors.email ? 'border-red-300 dark:border-red-500/50' : ''}`}
              />
              {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>}
            </div>

            {/* password */}
            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={values.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className={`input-base pr-11 dark:bg-[#141F36] dark:border-white/10 dark:text-white placeholder:text-[#6B7280] dark:placeholder:text-[#6B7280] ${errors.password ? 'border-red-300 dark:border-red-500/50' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-red-500">{errors.password}</p>}
            </div>

            {/* remember + forgot */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <label className="flex items-center gap-2 min-h-[44px] cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded text-[#14213D] dark:text-[#D4A84F] focus:ring-[#D4A84F]" />
                <span className="text-[#6B7280] dark:text-[#D1D5DB]">Remember me</span>
              </label>
              <Link to="/forgot-password" className="inline-flex items-center min-h-[44px] text-[#14213D] dark:text-[#D4A84F] font-semibold hover:underline">
                Forgot password?
              </Link>
            </div>

            {/* submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] py-3.5 text-base font-semibold rounded-full flex items-center justify-center gap-2 transition-all bg-[#14213D] text-white hover:bg-[#1d2f55] dark:bg-[#D4A84F] dark:text-[#14213D] dark:hover:bg-[#E0BA68] disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
              id="login-submit"
            >
              {loading
                ? <><Spinner size="sm" /> Signing in...</>
                : <><LogIn className="w-5 h-5" /> Sign In</>}
            </button>
          </form>

          <p className="text-center text-sm text-[#6B7280] dark:text-[#D1D5DB] mt-8">
            Don't have an account?{' '}
            <Link to="/register" state={location.state} className="text-[#14213D] dark:text-[#D4A84F] font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
