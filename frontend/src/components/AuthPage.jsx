import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Mail,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Sun,
  Moon,
} from 'lucide-react';
import { api } from '../services/api';

/**
 * AuthPage Component (Swiss Private Wealth & Institutional Aesthetic)
 */
function AuthPageBase({ onAuthSuccess, onBypass }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [authTheme, setAuthTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark')
        ? 'dark'
        : localStorage.getItem('theme') || 'dark';
    }
    return 'dark';
  });

  const toggleAuthTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    const next = isDark ? 'light' : 'dark';
    if (next === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
    try {
      localStorage.setItem('theme', next);
    } catch {}
    setAuthTheme(next);
  };

  const handleQuickFillDemo = async () => {
    const demoEmail = 'user@example.com';
    const demoPass = 'UserPass@2026';
    await api.seedDemoAccount(demoEmail, demoPass, 'Demo Scholar');
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (isLogin) {
        const res = await api.login(email, password);
        setSuccessMsg('Credentials verified. Initializing private workspace...');
        setTimeout(() => {
          onAuthSuccess(res.user);
        }, 300);
      } else {
        if (!fullName.trim()) {
          throw new Error('Please enter your full name.');
        }
        await api.signup(email, password, fullName);
        setSuccessMsg('Member profile registered. Signing in...');
        const loginRes = await api.login(email, password);
        setTimeout(() => {
          onAuthSuccess(loginRes.user);
        }, 300);
      }
    } catch (err) {
      const msg = err.message || '';
      setError(msg || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F8F7F4] dark:bg-[#0A0B0D] text-[#16181D] dark:text-[#F4F3EF] flex flex-col justify-between items-center p-4 sm:p-6 overflow-hidden transition-colors duration-200">
      <div className="wealth-ambient-vignette" />

      {/* Minimalist Top Bar */}
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md pt-2 flex items-center justify-between z-10"
      >
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#9E7B3B] dark:bg-[#C9A86A]" />
          <span className="font-editorial text-lg font-semibold tracking-tight">
            Variance Tracker
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAuthTheme}
            className="p-2 rounded-lg text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] bg-white dark:bg-[#121418] border border-[#16181D]/[0.1] dark:border-white/[0.08] transition-colors cursor-pointer"
            title="Toggle Theme"
          >
            {authTheme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-[#C9A86A]" strokeWidth={1.5} />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[#9E7B3B]" strokeWidth={1.5} />
            )}
          </button>

          {onBypass && (
            <button
              onClick={onBypass}
              className="text-xs text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] px-3 py-1.5 rounded-lg bg-white dark:bg-[#121418] border border-[#16181D]/[0.1] dark:border-white/[0.08] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span>Guest Access</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </motion.header>

      {/* Main Centered Authentication Card */}
      <main className="w-full max-w-md my-auto py-8 z-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="wealth-card p-7 sm:p-9"
        >
          {/* Tab Switcher */}
          <div className="relative flex p-1 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.08] dark:border-white/[0.08] mb-7">
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setError('');
                setSuccessMsg('');
              }}
              className="relative flex-1 py-2 text-xs font-medium rounded-md text-center cursor-pointer z-10"
            >
              {isLogin && (
                <motion.div
                  layoutId="active-auth-tab"
                  className="absolute inset-0 rounded-md bg-white dark:bg-[#121418] border border-[#9E7B3B]/40 dark:border-[#C9A86A]/40 shadow-sm"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <span
                className={`relative z-10 ${
                  isLogin
                    ? 'text-[#16181D] dark:text-[#F4F3EF] font-semibold'
                    : 'text-[#64676E] dark:text-[#8E929B]'
                }`}
              >
                Sign In
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsLogin(false);
                setError('');
                setSuccessMsg('');
              }}
              className="relative flex-1 py-2 text-xs font-medium rounded-md text-center cursor-pointer z-10"
            >
              {!isLogin && (
                <motion.div
                  layoutId="active-auth-tab"
                  className="absolute inset-0 rounded-md bg-white dark:bg-[#121418] border border-[#9E7B3B]/40 dark:border-[#C9A86A]/40 shadow-sm"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <span
                className={`relative z-10 ${
                  !isLogin
                    ? 'text-[#16181D] dark:text-[#F4F3EF] font-semibold'
                    : 'text-[#64676E] dark:text-[#8E929B]'
                }`}
              >
                Create Account
              </span>
            </button>
          </div>

          <div className="text-center mb-6">
            <h1 className="font-editorial text-2xl font-semibold tracking-tight text-[#16181D] dark:text-[#F4F3EF]">
              {isLogin ? 'Private Client Access' : 'Open Member Ledger'}
            </h1>
            <p className="text-xs text-[#64676E] dark:text-[#8E929B] mt-1.5 leading-relaxed">
              {isLogin
                ? 'Authenticate to review normalized ledger flows and cash notes.'
                : 'Register your credentials with local SHA-256 encryption.'}
            </p>
          </div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mb-4 p-3 rounded-lg bg-[#B84A52]/10 border border-[#B84A52]/25 text-[#B84A52] dark:text-[#D1666E] text-xs flex items-center gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{error}</span>
              </motion.div>
            )}

            {successMsg && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mb-4 p-3 rounded-lg bg-[#2E8B67]/10 border border-[#2E8B67]/25 text-[#2E8B67] dark:text-[#3FA77E] text-xs flex items-center gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{successMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64676E] dark:text-[#8E929B]" strokeWidth={1.5} />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Alex Morgan"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.12] dark:border-white/[0.1] text-[#16181D] dark:text-[#F4F3EF] placeholder-[#64676E]/60 dark:placeholder-[#8E929B]/60 text-xs focus:outline-none focus:border-[#9E7B3B] dark:focus:border-[#C9A86A] transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64676E] dark:text-[#8E929B]" strokeWidth={1.5} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="client@domain.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.12] dark:border-white/[0.1] text-[#16181D] dark:text-[#F4F3EF] placeholder-[#64676E]/60 dark:placeholder-[#8E929B]/60 text-xs focus:outline-none focus:border-[#9E7B3B] dark:focus:border-[#C9A86A] transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-[#64676E] dark:text-[#8E929B] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64676E] dark:text-[#8E929B]" strokeWidth={1.5} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-[#F8F7F4] dark:bg-[#0A0B0D] border border-[#16181D]/[0.12] dark:border-white/[0.1] text-[#16181D] dark:text-[#F4F3EF] placeholder-[#64676E]/60 dark:placeholder-[#8E929B]/60 text-xs font-mono focus:outline-none focus:border-[#9E7B3B] dark:focus:border-[#C9A86A] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] cursor-pointer p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" strokeWidth={1.5} /> : <Eye className="w-4 h-4" strokeWidth={1.5} />}
                </button>
              </div>
            </div>

            {isLogin && (
              <div className="pt-1 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={handleQuickFillDemo}
                  className="text-[#9E7B3B] dark:text-[#C9A86A] hover:underline text-[11px] font-medium cursor-pointer"
                >
                  Fill Demo Credentials
                </button>
                <span className="text-[10px] text-[#64676E] dark:text-[#8E929B] font-mono">
                  SHA-256 Local Vault
                </span>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg font-semibold text-xs sm:text-sm text-white dark:text-[#0A0B0D] bg-[#9E7B3B] hover:bg-[#8A6A30] dark:bg-[#C9A86A] dark:hover:bg-[#D6B87E] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>{isLogin ? 'Sign In to Workspace' : 'Create Account'}</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </main>

      <footer className="w-full max-w-md pb-2 text-center text-[11px] text-[#64676E] dark:text-[#8E929B] flex items-center justify-center gap-1.5 z-10">
        <ShieldCheck className="w-3.5 h-3.5 text-[#2E8B67] dark:text-[#3FA77E]" strokeWidth={1.5} />
        <span>Isolated Client-Side Storage &bull; Zero External Leakage</span>
      </footer>
    </div>
  );
}

export const AuthPage = React.memo(AuthPageBase);
export default AuthPage;
