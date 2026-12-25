import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Info, ShieldCheck, Activity, Camera, AlertTriangle, ArrowRight } from 'lucide-react';
import { useVisio } from '../../context/VisioContext';
import { authService } from '../../services/authService';
import { Logo } from '../../components/common/Logo';

export const StaffLoginPage: React.FC = () => {
  const { setStaffSession, staffUser } = useVisio();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextRoute = searchParams.get('next') || '/control/overview';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!identifier.trim()) {
      setError('Please enter your staff email or username.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    try {
      setLoading(true);
      const user = await authService.loginStaff({
        identifier: identifier.trim(),
        password,
        rememberMe,
      });
      setStaffSession(user, rememberMe);
      navigate(nextRoute.startsWith('/control') ? nextRoute : '/control/overview', {
        replace: true,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setIdentifier('supervisor@visio-demo.lk');
    setPassword('visio2026');
    setError(null);
  };

  return (
    <div className="visio-login ex-login min-h-screen text-[#14243B]">
      <aside className="ex-login-brand">
      <Link to="/" aria-label="VISIO public home"><Logo/></Link>
      <div className="ex-login-story"><span className="ex-kicker">VISIO CONTROL</span><h2>A clearer view.<br/>A calmer space.</h2><p>Monitor crowd levels, understand risk and coordinate responses in one focused workspace.</p>
      <div className="ex-login-features">{[{Icon:Activity,title:'Occupancy intelligence',text:'Camera-specific sample trends and forecasts'},{Icon:AlertTriangle,title:'Prioritised response',text:'Review threshold alerts and incident actions'},{Icon:Camera,title:'Controlled AI testing',text:'Explicit webcam frame analysis'}].map(({Icon,title,text})=><div key={title}><span><Icon size={20}/></span><div><strong>{title}</strong><p>{text}</p></div></div>)}</div></div>
      <p className="ex-login-foot"><ShieldCheck size={17}/> Private pilot and isolated demonstration workspaces. No institutional camera feeds.</p>
      </aside><div className="ex-login-form"><div className="max-w-md w-full mx-auto space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-[#52657D] hover:text-[#087E77] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to VISIO Public website</span>
        </Link>

        <div className="p-6 sm:p-8 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Logo />
              <span className="text-[11px] font-mono font-semibold tracking-wider text-[#087E77] px-2 py-0.5 rounded bg-[#EEF4F8] border border-[#D4E0E9]">
                CONTROL
              </span>
            </div>
            <p className="visio-section-kicker">AUTHORISED WORKSPACE / PILOT & DEMO</p><h1 className="text-2xl font-bold text-[#14243B] pt-2">Welcome to VISIO Control</h1>
            <p className="text-xs text-[#52657D] leading-relaxed">
              Sign in with your privately provisioned pilot account or use the public demonstration credentials below. Institutional camera data is not enabled.
            </p>
          </div>

          {staffUser && (
            <div className="p-3 rounded-lg bg-[#15803D]/10 border border-[#15803D]/30 flex items-center justify-between gap-2 text-xs">
              <span className="text-[#15803D] font-medium">
                Active workspace: {staffUser.fullName}
              </span>
              <Link
                to={nextRoute.startsWith('/control') ? nextRoute : '/control/overview'}
                className="text-[#087E77] font-semibold hover:underline whitespace-nowrap"
              >
                Continue →
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="staff-id"
                className="block text-xs font-medium text-[#52657D] mb-1.5"
              >
                Email or Username
              </label>
              <input
                id="staff-id"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                autoComplete="username"
                placeholder="Enter your email or username"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
              />
            </div>

            <div>
              <label
                htmlFor="staff-pw"
                className="block text-xs font-medium text-[#52657D] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="staff-pw"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter your password"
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

            <label className="inline-flex items-center gap-2 text-xs text-[#52657D] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-[#087E77]"
              />
              <span>Remember demo session on this browser</span>
            </label>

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
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#087E77] text-white text-sm font-semibold hover:bg-[#076B65] transition-colors disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{loading ? 'Signing in...' : 'Sign in to VISIO Control'}</span>
            </button>
          </form>
          {/* Demo credentials notice */}
          <div className="ex-demo-login">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#14243B]">Explore the demo</span>
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="text-[#087E77] hover:underline font-medium"
              >
                Use sample login
              </button>
            </div>
            <div className="font-mono text-[11px] text-[#52657D] space-y-0.5">
              <p>Email / User: supervisor@visio-demo.lk</p>
              <p>Password: visio2026</p>
            </div>
          </div>



          <div className="flex items-start gap-2 pt-3 border-t border-[#D4E0E9] text-[11px] text-[#52657D] leading-relaxed">
            <Info className="w-3.5 h-3.5 text-[#52657D] shrink-0 mt-0.5" />
            <span>
              Public demo sessions are disposable. Privately provisioned pilot accounts retain their assigned-branch test workspace between sign-ins. Neither mode accesses institutional camera data.
            </span>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};
