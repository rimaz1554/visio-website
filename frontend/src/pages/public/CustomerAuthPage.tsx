import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Info } from 'lucide-react';
import { useVisio } from '../../context/VisioContext';
import { authService } from '../../services/authService';
import { Logo } from '../../components/common/Logo';
import { Modal } from '../../components/common/Modal';

export const CustomerAuthPage: React.FC = () => {
  const { customerUser, setCustomerSession, logoutCustomer } = useVisio();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (mode === 'register') {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Password and confirmation password do not match.');
        return;
      }
    }

    try {
      setSubmitting(true);
      const user =
        mode === 'login'
          ? await authService.loginCustomer({ email: trimmedEmail, password })
          : await authService.registerCustomer({
              fullName: fullName.trim(),
              email: trimmedEmail,
              password,
            });
      setCustomerSession(user, rememberMe);
      navigate('/smart-visits');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete authentication.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.includes('@')) {
      setResetMessage('Please enter a valid email address.');
      return;
    }
    setResetMessage(
      `Email reset delivery is not configured. If ${resetEmail} needs a reset, contact the project administrator.`
    );
  };

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-12">
      <div className="p-6 sm:p-8 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-6">
        <div className="space-y-2">
          <Logo />
          <h1 className="text-xl font-bold text-[#14243B] pt-2">
            {mode === 'login' ? 'Customer Portal Login' : 'Create Customer Account'}
          </h1>
          <p className="text-xs text-[#52657D] leading-relaxed">
            Optional server-backed customer test account. Public branch
            crowd data remains accessible without signing in.
          </p>
        </div>

        <div className="flex items-start gap-2 p-3 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-xs text-[#52657D]">
          <Info className="w-4 h-4 text-[#087E77] shrink-0 mt-0.5" />
          <span>
            Test accounts are stored in the VISIO database with hashed passwords. Use a test email and a unique password, not your institutional credentials.
          </span>
        </div>

        {customerUser ? (
          <div className="p-4 rounded-lg bg-[#EEF4F8] border border-[#15803D]/40 space-y-3">
            <div className="flex items-center gap-2 text-[#15803D] text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Signed in as {customerUser.fullName}</span>
            </div>
            <p className="text-xs text-[#52657D]">{customerUser.email}</p>
            <div className="flex items-center gap-3 pt-1">
              <Link
                to="/branches"
                className="px-4 py-2 rounded-lg bg-[#087E77] text-white text-xs font-semibold"
              >
                Browse Branches
              </Link>
              <button
                type="button"
                onClick={logoutCustomer}
                className="px-4 py-2 rounded-lg border border-[#D4E0E9] text-xs font-medium text-[#14243B]"
              >
                Sign out
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Mode Tabs */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9]">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`py-2 rounded-md text-xs font-semibold transition-colors ${
                  mode === 'login'
                    ? 'bg-[#FFFFFF] text-[#087E77]'
                    : 'text-[#52657D] hover:text-[#14243B]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`py-2 rounded-md text-xs font-semibold transition-colors ${
                  mode === 'register'
                    ? 'bg-[#FFFFFF] text-[#087E77]'
                    : 'text-[#52657D] hover:text-[#14243B]'
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="cust-name"
                    className="block text-xs font-medium text-[#52657D] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Amaya Fernando"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="cust-email"
                  className="block text-xs font-medium text-[#52657D] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="cust-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="visitor@example.lk"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
                />
              </div>

              <div>
                <label
                  htmlFor="cust-password"
                  className="block text-xs font-medium text-[#52657D] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="cust-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52657D] hover:text-[#14243B]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="cust-confirm"
                    className="block text-xs font-medium text-[#52657D] mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="cust-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
                  />
                </div>
              )}

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-[#52657D] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-[#087E77]"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setResetMessage(null);
                    setForgotOpen(true);
                  }}
                  className="text-[#087E77] hover:underline font-medium"
                >
                  Forgot password?
                </button>
              </div>

              {error && (
                <p
                  role="alert"
                  className="p-3 rounded-lg bg-[#C43242]/10 border border-[#C43242]/40 text-xs text-[#C43242]"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-lg bg-[#087E77] text-white text-sm font-semibold hover:bg-[#076B65] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Sign in (Demo)'
                    : 'Create Account (Demo)'}
              </button>
            </form>
          </>
        )}

        <div className="pt-4 border-t border-[#D4E0E9] flex items-center justify-between text-xs text-[#52657D]">
          <Link to="/branches" className="hover:text-[#14243B]">
            Continue without login →
          </Link>
          <Link to="/control/login" className="text-[#087E77] hover:underline">
            Staff Sign-in
          </Link>
        </div>
      </div>

      <Modal
        open={forgotOpen}
        title="Reset Password (Demo)"
        onClose={() => setForgotOpen(false)}
      >
        <form onSubmit={handleForgotSubmit} className="space-y-4">
          <p className="text-xs text-[#52657D] leading-relaxed">
            Enter your account email to preview the password recovery workflow.
          </p>
          <div>
            <label htmlFor="reset-email" className="block text-xs font-medium text-[#52657D] mb-1.5">
              Email Address
            </label>
            <input
              id="reset-email"
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="visitor@example.lk"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
            />
          </div>
          {resetMessage && (
            <p className="p-3 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-xs text-[#14243B]">
              {resetMessage}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#D4E0E9] text-xs font-medium text-[#52657D]"
            >
              Close
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#087E77] text-white text-xs font-semibold"
            >
              Send Reset Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
