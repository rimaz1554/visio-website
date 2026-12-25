import { motion, useReducedMotion } from 'motion/react';
import { useLocation as usePageLocation } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, ArrowUpRight, Home, MapPin, CalendarDays, Info } from 'lucide-react';
import { useVisio } from '../context/VisioContext';
import { Logo } from '../components/common/Logo';

export const PublicLayout: React.FC = () => {
  const { customerUser, logoutCustomer, staffUser } = useVisio();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location=usePageLocation();
  useEffect(()=>{setMobileOpen(false);},[location.pathname]);
  useEffect(()=>{const handler=(e:KeyboardEvent)=>{if(e.key==="Escape")setMobileOpen(false);};window.addEventListener("keydown",handler);return()=>window.removeEventListener("keydown",handler);},[]);

  const navLinks = [
    { to: '/', label: 'Home', end: true },
    { to: '/branches', label: 'Find branches' },
    { to: '/smart-visits', label: 'Plan a visit' },
    { to: '/about', label: 'About' },
  ];

  const handleExploreDemo = () => {
    setMobileOpen(false);
    if (staffUser) {
      navigate('/control/live');
    } else {
      navigate('/control/login?next=/control/live');
    }
  };

  return (
    <div className="visio-public min-h-screen flex flex-col bg-[#F4F8FC] text-[#14243B]">
      <a href="#public-main" className="ux-skip">Skip to content</a>
      <header className="visio-public-header sticky top-0 z-40 border-b border-[#D4E0E9] bg-[#F4F8FC]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
          {/* Brand + PUBLIC label */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/"
              className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087E77] rounded-lg"
            >
              <Logo />
            </Link>
            <span className="hidden sm:inline-block text-[11px] font-mono font-semibold tracking-wider text-[#52657D] border-l border-[#D4E0E9] pl-3">
              PUBLIC PORTAL
            </span>
          </div>

          {/* Primary desktop nav */}
          <nav className="hidden lg:flex items-center gap-5" aria-label="Public navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `text-sm font-medium whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                    isActive
                      ? 'text-[#087E77] border-[#087E77]'
                      : 'text-[#52657D] border-transparent hover:text-[#14243B]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Auth & Demo CTA */}
          <div className="hidden lg:flex items-center gap-4 shrink-0">
            {customerUser ? (
              <div className="flex items-center gap-3 text-sm">
                <span className="text-[#52657D] truncate max-w-[140px]">
                  {customerUser.fullName}
                </span>
                <button
                  type="button"
                  onClick={logoutCustomer}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52657D] hover:text-[#14243B] whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="text-sm font-medium text-[#52657D] hover:text-[#14243B] whitespace-nowrap shrink-0 transition-colors"
              >
                Login
              </Link>
            )}

            <Link to={staffUser?'/control/overview':'/control/login'} className="ux-nav-cta"><span>Staff console</span><ArrowUpRight size={16}/></Link>

          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 rounded-lg border border-[#D4E0E9] bg-[#EEF4F8] text-[#14243B]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#D4E0E9] bg-[#EEF4F8] px-4 py-4 space-y-3">
            <nav className="flex flex-col gap-2" aria-label="Mobile public navigation">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-lg text-sm font-medium ${
                      isActive
                        ? 'bg-[#FFFFFF] text-[#087E77]'
                        : 'text-[#52657D] hover:text-[#14243B]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="pt-3 border-t border-[#D4E0E9] flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#52657D] hover:text-[#14243B]"
              >
                {customerUser ? `Signed in: ${customerUser.fullName}` : 'Customer Login'}
              </Link>
              <Link
                to={staffUser ? '/control/overview' : '/control/login'}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#14243B] hover:text-[#087E77]"
              >
                Staff Sign-in
              </Link>
              <button
                type="button"
                onClick={handleExploreDemo}
                className="w-full py-2.5 rounded-lg bg-[#087E77] text-white text-sm font-semibold"
              >
                Staff demo
              </button>
            </div>
          </div>
        )}
      </header>

      <main id="public-main" tabIndex={-1} className="flex-1">
        <AnimatedOutlet />
      </main>

      <nav className="ux-mobile-nav" aria-label="Quick navigation">{[{to:"/",label:"Home",Icon:Home},{to:"/branches",label:"Branches",Icon:MapPin},{to:"/smart-visits",label:"Plan",Icon:CalendarDays},{to:"/about",label:"About",Icon:Info}].map(({to,label,Icon})=><NavLink key={to} to={to} end={to==="/"}><Icon size={20}/><span>{label}</span></NavLink>)}</nav>
      <footer className="visio-footer border-t border-[#D4E0E9] bg-[#EEF4F8] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2 space-y-3">
              <Logo />
              <p className="text-sm text-[#52657D] max-w-md leading-relaxed">
                VISIO is an academic computer-vision crowd monitoring prototype designed to help
                banks, hospitals, and government offices manage queue congestion while guiding
                visitors toward calmer visiting windows.
              </p>
              <p className="text-xs text-[#52657D]">
                All branch figures and camera previews shown in this interface use simulated
                demonstration data.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#14243B] mb-3">Public Portal</h3>
              <ul className="space-y-2 text-sm text-[#52657D]">
                <li>
                  <Link to="/" className="hover:text-[#087E77] transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/branches" className="hover:text-[#087E77] transition-colors">
                    Find a Branch
                  </Link>
                </li>
                <li>
                  <Link to="/smart-visits" className="hover:text-[#087E77] transition-colors">
                    Smart Visits
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-[#087E77] transition-colors">
                    About VISIO
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#14243B] mb-3">Staff Operations</h3>
              <ul className="space-y-2 text-sm text-[#52657D]">
                <li>
                  <Link to="/control/login" className="hover:text-[#087E77] transition-colors">
                    VISIO Control Sign-in
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-[#087E77] transition-colors">
                    Customer Portal Login
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#D4E0E9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#52657D]">
            <span>VISIO · Intelligent Crowd Monitoring &amp; Occupancy Management System</span>
            <span>Software Development Group Project Demonstration · Simulated Data Only</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

function AnimatedOutlet() {
  const location = usePageLocation();
  const reduced = useReducedMotion();
  return <motion.div key={location.pathname} initial={reduced ? false : {opacity: 0, y: 6}} animate={{opacity: 1, y: 0}} transition={{duration: 0.22}}><Outlet /></motion.div>;
}
