import { motion, useReducedMotion } from 'motion/react';
import { useLocation as usePageLocation } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Camera,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Pentagon,
  Settings,
  TrendingUp,
  X,
} from 'lucide-react';
import { useVisio } from '../context/VisioContext';
import { useClock } from '../hooks/useClock';
import { Logo } from '../components/common/Logo';
import { StatusBadge } from '../components/common/StatusBadge';

export const StaffLayout: React.FC = () => {
  const {
    staffUser,
    logoutStaff,
    alerts,
    incidents,
    publicBranches,
    selectedBranchId,
    setSelectedBranchId,
    settings,
    connectionMode,
    lastSync,
    saving,
  } = useVisio();
  const now = useClock();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  useEffect(()=>{setMobileDrawerOpen(false);setNotifOpen(false);},[location.pathname]);
  useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==='Escape'){setMobileDrawerOpen(false);setNotifOpen(false);}};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[]);

  if (!staffUser) {
    const nextPath = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/control/login?next=${nextPath}`} replace />;
  }

  const unacknowledgedAlerts = alerts.filter((a) => !a.acknowledged);
  const openIncidentsCount = incidents.filter((i) => i.status !== 'Resolved').length;

  const navItems = [
    { to: '/control/overview', label: 'Overview', icon: LayoutDashboard },
    { to: '/control/live', label: 'Live Monitoring', icon: Activity },
    { to: '/control/cameras', label: 'Cameras', icon: Camera },
    { to: '/control/zones', label: 'Monitoring Zones', icon: Pentagon },
    {
      to: '/control/alerts',
      label: 'Alerts',
      icon: AlertTriangle,
      badge: unacknowledgedAlerts.length,
    },
    {
      to: '/control/incidents',
      label: 'Incidents',
      icon: ClipboardList,
      badge: openIncidentsCount,
    },
    { to: '/control/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/control/predictions', label: 'Predictions', icon: TrendingUp },
    { to: '/control/audit', label: 'Activity & Audit', icon: ClipboardList },
    { to: '/control/settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = () => {
    logoutStaff();
    navigate('/control/login');
  };

  const formattedClock = now.toLocaleString('en-LK', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto" aria-label="Staff navigation">
      {navItems.map((item,index) => {
        const Icon = item.icon;
        return (
          <React.Fragment key={item.to}>
          {(!collapsed||isMobile)&&[0,2,4,6,8].includes(index)&&<p className="ux-nav-group">{({0:"WORKSPACE",2:"CONFIGURATION",4:"RESPONSE",6:"INTELLIGENCE",8:"ADMINISTRATION"} as Record<number,string>)[index]}</p>}
          <NavLink
            title={item.label}
            aria-label={item.label}
            to={item.to}
            onClick={() => {
              if (isMobile) setMobileDrawerOpen(false);
            }}
            className={({ isActive }) =>
              `flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#087E77] text-white font-semibold'
                  : 'text-[#52657D] hover:bg-[#FFFFFF] hover:text-[#14243B]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                </span>
                {(!collapsed || isMobile) && item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[11px] font-mono font-semibold tabular-nums ${
                      isActive
                        ? 'bg-[#F4F8FC] text-[#087E77]'
                        : 'bg-[#C43242]/15 text-[#C43242]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
          </React.Fragment>
        );
      })}
    </nav>
  );

  return (
    <div className="visio-staff min-h-screen flex bg-[#F4F8FC] text-[#14243B]">
      <a className="ux-skip" href="#staff-main">Skip to workspace content</a>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`visio-sidebar hidden lg:flex flex-col shrink-0 border-r border-[#D4E0E9] bg-[#EEF4F8] transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#D4E0E9]">
          <Link to="/control/overview" className="flex items-center gap-2 min-w-0">
            <Logo compact={collapsed} />
            {!collapsed && (
              <span className="text-[10px] font-mono font-semibold tracking-wider text-[#087E77] border-l border-[#D4E0E9] pl-2">
                CONTROL
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-md text-[#52657D] hover:text-[#14243B] hover:bg-[#FFFFFF]"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {renderNavLinks(false)}

        <div className="p-2.5 border-t border-[#D4E0E9] space-y-1">
          {!collapsed && (
            <Link
              to="/"
              className="block px-3 py-2 rounded-lg text-xs text-[#52657D] hover:text-[#087E77] transition-colors"
            >
              ← VISIO Public Site
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#52657D] hover:bg-[#FFFFFF] hover:text-[#C43242] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#14243B]/65"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative w-64 max-w-[85vw] flex flex-col bg-[#EEF4F8] border-r border-[#D4E0E9] z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-[#D4E0E9]">
              <Logo />
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close navigation drawer"
                className="p-1.5 rounded-md text-[#52657D] hover:text-[#14243B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavLinks(true)}
            <div className="p-3 border-t border-[#D4E0E9] space-y-2">
              <Link
                to="/"
                onClick={() => setMobileDrawerOpen(false)}
                className="block px-3 py-2 text-xs text-[#52657D]"
              >
                ← VISIO Public Site
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#C43242] bg-[#FFFFFF]"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-[#D4E0E9] bg-[#F4F8FC]/95 backdrop-blur-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open staff menu"
              className="lg:hidden p-2 rounded-lg border border-[#D4E0E9] bg-[#EEF4F8] text-[#14243B]"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <label htmlFor="staff-branch-select" className="sr-only">
                Overview branch
              </label>
              <select
                id="staff-branch-select" title="Filter the operations overview by branch"
                value={selectedBranchId}
                disabled={staffUser.workspaceMode==="pilot"}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="max-w-[200px] sm:max-w-xs truncate px-3 py-1.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-xs font-medium text-[#14243B] focus:outline-none focus:border-[#087E77]"
              >
                {publicBranches.filter(b=>staffUser.workspaceMode!=="pilot"||b.id===staffUser.assignedBranchId).map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <span title={lastSync ? "Last synced "+new Date(lastSync).toLocaleTimeString() : "Connecting"} className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EEF4F8] border border-[#D4E0E9] text-[11px] font-mono text-[#52657D] whitespace-nowrap">
              {saving?'Saving changes…':(staffUser.workspaceMode==='pilot'?'Private pilot':'Demo')+' · '+(connectionMode==='live'?'Live updates':connectionMode==='polling'?'Polling fallback':'Connecting…')}
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <span className="hidden xl:inline-block text-xs font-mono tabular-nums text-[#52657D]">
              {formattedClock}
            </span>

            {/* Notifications popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative p-2 rounded-lg border border-[#D4E0E9] bg-[#EEF4F8] text-[#14243B] hover:border-[#087E77]/60 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unacknowledgedAlerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C43242] text-[10px] font-mono font-bold text-white flex items-center justify-center">
                    {unacknowledgedAlerts.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] shadow-2xl p-4 space-y-3 z-50">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-[#14243B]">
                      Active Notifications ({unacknowledgedAlerts.length})
                    </h3>
                    <Link
                      to="/control/alerts"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[#087E77] hover:underline"
                    >
                      View all
                    </Link>
                  </div>
                  {unacknowledgedAlerts.length === 0 ? (
                    <p className="text-xs text-[#52657D] py-3">
                      No unacknowledged alerts at this time.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {unacknowledgedAlerts.slice(0, 4).map((alert) => (
                        <Link
                          key={alert.id}
                          to="/control/alerts"
                          onClick={() => setNotifOpen(false)}
                          className="block p-2.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] hover:border-[#087E77]/50 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <StatusBadge status={alert.severity} />
                            <span className="text-[11px] font-mono tabular-nums text-[#52657D]">
                              {alert.currentOccupancy}%
                            </span>
                          </div>
                          <p className="text-xs text-[#14243B] truncate">{alert.zoneName}</p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Staff Profile */}
            <Link
              to="/control/settings"
              className="flex items-center gap-2.5 pl-3 border-l border-[#D4E0E9]"
            >
              <div className="w-8 h-8 rounded-lg bg-[#FFFFFF] border border-[#D4E0E9] flex items-center justify-center text-xs font-bold text-[#087E77]">
                {staffUser.fullName
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <p className="text-xs font-semibold text-[#14243B] truncate max-w-[130px]">
                  {settings.staffDisplayName || staffUser.fullName}
                </p>
                <p className="text-[11px] text-[#52657D] truncate max-w-[130px]">
                  {settings.staffRole || staffUser.role}
                </p>
              </div>
            </Link>
          </div>
        </header>

        <main id="staff-main" tabIndex={-1} className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <div className="ux-breadcrumb"><Link to="/control/overview">Workspace</Link><ChevronRight size={13}/><span>{navItems.find(n=>n.to===location.pathname)?.label||"Overview"}</span></div>
          <AnimatedOutlet />
        </main>
      </div>
    </div>
  );
};

function AnimatedOutlet() {
  const location = usePageLocation();
  const reduced = useReducedMotion();
  return <motion.div key={location.pathname} initial={reduced ? false : {opacity: 0, y: 6}} animate={{opacity: 1, y: 0}} transition={{duration: 0.22}}><Outlet /></motion.div>;
}
