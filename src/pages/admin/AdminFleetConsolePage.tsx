import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Bell,
  Bike,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  FileCheck,
  LogOut,
  MapPin,
  Menu,
  Navigation,
  Package,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Sparkles,
  Truck,
  UserCheck,
  Users,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context';
import { deliveryService, notificationService } from '../../services';
import {
  CODSettlementRecord,
  DeliverySettingsData,
  FleetAssignment,
  FleetDashboardData,
  FleetLiveLocationItem,
  FleetRider,
  NotificationItem,
  RiderApplicationItem,
  RiderEarningRecord,
} from '../../types';
import { isUserAdmin } from '../../utils';
import AdminAuthView from '../../components/admin/AdminAuthView';
import FleetLiveMap from '../../components/delivery/admin/FleetLiveMap';
import {
  ApplicationReviewModal,
  AssignmentDetailModal,
  RiderProfileModal,
} from '../../components/delivery/admin/FleetModals';
import {
  FleetFinanceSection,
  FleetNotificationsSection,
  FleetReportsSection,
  FleetSettingsSection,
} from '../../components/delivery/admin/FleetFinanceReportsTabs';

type FleetSection =
  | 'dashboard'
  | 'live-tracking'
  | 'dispatch'
  | 'riders'
  | 'applications'
  | 'all-deliveries'
  | 'pending-assignments'
  | 'active-deliveries'
  | 'failed-deliveries'
  | 'earnings'
  | 'cod'
  | 'settlements'
  | 'reports'
  | 'performance'
  | 'notifications'
  | 'settings';

const NAV_GROUPS: Array<{
  title: string;
  items: Array<{ id: FleetSection; label: string; icon: React.ComponentType<{ className?: string }> }>;
}> = [
  {
    title: 'OVERVIEW',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
      { id: 'live-tracking', label: 'Live Rider Tracking', icon: Navigation },
      { id: 'dispatch', label: 'Delivery Dispatch', icon: Truck },
    ],
  },
  {
    title: 'RIDER OPERATIONS',
    items: [
      { id: 'riders', label: 'Rider Management', icon: Users },
      { id: 'applications', label: 'Rider Applications', icon: UserCheck },
      { id: 'all-deliveries', label: 'All Deliveries', icon: Package },
      { id: 'pending-assignments', label: 'Pending Assignments', icon: Clock },
      { id: 'active-deliveries', label: 'Active Deliveries', icon: Activity },
      { id: 'failed-deliveries', label: 'Failed Deliveries', icon: AlertTriangle },
    ],
  },
  {
    title: 'FINANCE',
    items: [
      { id: 'earnings', label: 'Rider Earnings', icon: Wallet },
      { id: 'cod', label: 'COD Management', icon: CreditCard },
      { id: 'settlements', label: 'Settlements', icon: FileCheck },
    ],
  },
  {
    title: 'ANALYTICS',
    items: [
      { id: 'reports', label: 'Delivery Reports', icon: ClipboardList },
      { id: 'performance', label: 'Rider Performance', icon: Shield },
    ],
  },
  {
    title: 'SYSTEM',
    items: [
      { id: 'notifications', label: 'Notifications', icon: Bell },
      { id: 'settings', label: 'Delivery Settings', icon: Settings },
    ],
  },
];

function StatusBadge({ status }: { status: string }) {
  const s = (status || '').toUpperCase();
  const cls =
    s === 'DELIVERED' || s === 'APPROVED' || s === 'ACTIVE' || s === 'AVAILABLE' || s === 'VERIFIED' || s === 'PAID'
      ? 'bg-emerald-50 text-[#059669] border-emerald-200'
      : s.includes('FAIL') || s === 'REJECTED' || s === 'SUSPENDED' || s === 'CANCELLED'
      ? 'bg-rose-50 text-rose-600 border-rose-200'
      : s === 'OUT_FOR_DELIVERY' || s === 'PICKED_UP' || s === 'BUSY' || s === 'RIDER_ACCEPTED'
      ? 'bg-sky-50 text-sky-700 border-sky-200'
      : 'bg-amber-50 text-amber-700 border-amber-200';
  return (
    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${cls}`}>
      {s.replace(/_/g, ' ')}
    </span>
  );
}

export default function AdminFleetConsolePage() {
  const { adminUser, loginAdmin, logoutAdmin, showToast, formatPrice, language } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSec = (searchParams.get('section') as FleetSection) || 'dashboard';
  const [section, setSection] = useState<FleetSection>(initialSec);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Admin auth view state if not signed in
  const [identifier, setIdentifier] = useState('admin@oyopasal.com');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Data state
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<FleetDashboardData | null>(null);

  // Dispatch
  const [dispatchQueue, setDispatchQueue] = useState<FleetAssignment[]>([]);
  const [preparingSuborders, setPreparingSuborders] = useState<any[]>([]);
  const [eligibleRiders, setEligibleRiders] = useState<FleetRider[]>([]);
  const [selectedRiderMap, setSelectedRiderMap] = useState<Record<string, string>>({});
  const [assigningId, setAssigningId] = useState<string | null>(null);

  // Riders & Applications
  const [ridersList, setRidersList] = useState<FleetRider[]>([]);
  const [riderSearch, setRiderSearch] = useState('');
  const [riderStatusFilter, setRiderStatusFilter] = useState('ALL');
  const [riderPage, setRiderPage] = useState(1);
  const [riderTotal, setRiderTotal] = useState(0);

  const [applications, setApplications] = useState<RiderApplicationItem[]>([]);
  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState('ALL');
  const [appPage, setAppPage] = useState(1);
  const [appTotal, setAppTotal] = useState(0);

  // Deliveries
  const [deliveries, setDeliveries] = useState<FleetAssignment[]>([]);
  const [deliverySearch, setDeliverySearch] = useState('');
  const [deliveryStatusFilter, setDeliveryStatusFilter] = useState('ALL');
  const [deliveryPage, setDeliveryPage] = useState(1);
  const [deliveryTotal, setDeliveryTotal] = useState(0);

  // Live Map
  const [liveRiders, setLiveRiders] = useState<FleetLiveLocationItem[]>([]);
  const [selectedMapRiderId, setSelectedMapRiderId] = useState<string | null>(null);
  const [staleThreshold, setStaleThreshold] = useState(180);
  const [gpsIntervalSec, setGpsIntervalSec] = useState(15);

  // Finance / Reports / Settings / Notifications
  const [earnings, setEarnings] = useState<RiderEarningRecord[]>([]);
  const [codSettlements, setCodSettlements] = useState<CODSettlementRecord[]>([]);
  const [reportsData, setReportsData] = useState<any>(null);
  const [reportFilters, setReportFilters] = useState({ from: '', to: '', rider_id: '', status: 'ALL' });
  const [settingsData, setSettingsData] = useState<DeliverySettingsData | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Modals
  const [modalRiderId, setModalRiderId] = useState<string | null>(null);
  const [modalAppId, setModalAppId] = useState<string | null>(null);
  const [modalAssignmentId, setModalAssignmentId] = useState<string | null>(null);

  const isAdmin = isUserAdmin(adminUser);

  const navigateSection = (sec: FleetSection, extraStatus?: string) => {
    setSection(sec);
    setMobileMenuOpen(false);
    setSearchParams({ section: sec });
    if (sec === 'riders' && extraStatus) {
      setRiderStatusFilter(extraStatus);
      setRiderPage(1);
    }
    if (sec === 'applications' && extraStatus) {
      setAppStatusFilter(extraStatus);
      setAppPage(1);
    }
    if (sec === 'all-deliveries' && extraStatus) {
      setDeliveryStatusFilter(extraStatus);
      setDeliveryPage(1);
    }
  };

  const loadSectionData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      if (section === 'dashboard') {
        const res = await deliveryService.getAdminDashboard();
        setDashboard(res.data);
      } else if (section === 'live-tracking') {
        const res = await deliveryService.getAdminLiveLocations();
        setLiveRiders(Array.isArray(res?.riders) ? res.riders : []);
        setStaleThreshold(res?.gps_stale_threshold_seconds || 180);
        setGpsIntervalSec(res?.gps_update_interval_seconds || 15);
      } else if (section === 'dispatch') {
        const res = await deliveryService.getDispatchQueue();
        setDispatchQueue(res.queue || []);
        setPreparingSuborders(res.preparing_suborders || []);
        setEligibleRiders(res.eligible_riders || []);
      } else if (section === 'riders') {
        const res = await deliveryService.getAdminRiders({
          status: riderStatusFilter !== 'ALL' ? riderStatusFilter : undefined,
          search: riderSearch || undefined,
          page: riderPage,
        });
        setRidersList(res.results || []);
        setRiderTotal(res.count || 0);
      } else if (section === 'applications') {
        const res = await deliveryService.getAdminApplications({
          status: appStatusFilter !== 'ALL' ? appStatusFilter : undefined,
          search: appSearch || undefined,
          page: appPage,
        });
        setApplications(res.results || []);
        setAppTotal(res.count || 0);
      } else if (['all-deliveries', 'pending-assignments', 'active-deliveries', 'failed-deliveries'].includes(section)) {
        const fixedStatus =
          section === 'pending-assignments'
            ? 'PENDING'
            : section === 'active-deliveries'
            ? 'ACTIVE'
            : section === 'failed-deliveries'
            ? 'FAILED'
            : deliveryStatusFilter;
        const res = await deliveryService.getAdminAssignments({
          status: fixedStatus !== 'ALL' ? fixedStatus : undefined,
          search: deliverySearch || undefined,
          page: deliveryPage,
        });
        setDeliveries(res.results || []);
        setDeliveryTotal(res.count || 0);
      } else if (section === 'earnings') {
        const res = await deliveryService.getAdminEarnings();
        setEarnings(res.results || []);
      } else if (section === 'cod' || section === 'settlements') {
        const res = await deliveryService.getAdminCODSettlements();
        setCodSettlements(res.results || []);
      } else if (section === 'reports' || section === 'performance') {
        const [repRes, rdrRes] = await Promise.all([
          deliveryService.getAdminReports(reportFilters),
          deliveryService.getAdminRiders({ page: 1 }),
        ]);
        setReportsData(repRes);
        setRidersList(rdrRes.results || []);
      } else if (section === 'notifications') {
        const res = await notificationService.getNotifications();
        setNotifications(res.results || []);
      } else if (section === 'settings') {
        const res = await deliveryService.getAdminSettings();
        setSettingsData(res.settings);
      }
    } catch (err: any) {
      const msg = err?.message || 'Unable to load fleet data';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  }, [
    isAdmin,
    section,
    riderStatusFilter,
    riderSearch,
    riderPage,
    appStatusFilter,
    appSearch,
    appPage,
    deliveryStatusFilter,
    deliverySearch,
    deliveryPage,
    reportFilters,
  ]);

  useEffect(() => {
    loadSectionData();
  }, [loadSectionData]);

  // Adaptive REST polling for Live Tracking & Dashboard
  useEffect(() => {
    if (!isAdmin || !['dashboard', 'live-tracking', 'dispatch'].includes(section)) return;
    const ms = Math.max(10000, gpsIntervalSec * 1000);
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadSectionData();
      }
    }, ms);
    return () => clearInterval(id);
  }, [isAdmin, section, gpsIntervalSec, loadSectionData]);

  if (!isAdmin) {
    return (
      <AdminAuthView
        user={adminUser}
        language={language}
        identifier={identifier}
        password={password}
        authLoading={authLoading}
        onChangeIdentifier={setIdentifier}
        onChangePassword={setPassword}
        onSubmit={async (e) => {
          e.preventDefault();
          setAuthLoading(true);
          try {
            await loginAdmin({ phone_or_email: identifier.trim(), password });
          } catch {
            // handled by toast
          } finally {
            setAuthLoading(false);
          }
        }}
        onQuickDemoAdmin={async () => {
          showToast('Please enter administrator credentials to sign in.', 'info');
        }}
        onLogout={logoutAdmin}
      />
    );
  }

  const handleManualAssign = async (targetId: string, isSuborder = false) => {
    const riderId = selectedRiderMap[targetId] || eligibleRiders[0]?.id;
    if (!riderId) {
      showToast('Select an approved rider first', 'error');
      return;
    }
    setAssigningId(targetId);
    try {
      await deliveryService.assignRider(
        isSuborder ? { sub_order_id: targetId, rider_id: riderId } : { assignment_id: targetId, rider_id: riderId }
      );
      showToast('Rider assigned and notified', 'success');
      loadSectionData();
    } catch (err: any) {
      showToast(err?.message || 'Assignment failed', 'error');
    } finally {
      setAssigningId(null);
    }
  };

  const handleAutoAssign = async (assignmentId: string) => {
    setAssigningId(assignmentId);
    try {
      const res = await deliveryService.autoAssignRider(assignmentId);
      showToast(`Auto-assigned to ${res.assignment.rider_name}`, 'success');
      loadSectionData();
    } catch (err: any) {
      showToast(err?.message || 'Auto-assignment failed', 'error');
    } finally {
      setAssigningId(null);
    }
  };

  const SidebarContent = (
    <div className="space-y-5">
      {NAV_GROUPS.map((grp) => (
        <div key={grp.title}>
          <p className="px-3 text-[10px] font-extrabold text-slate-500 mb-1.5">
            {grp.title}
          </p>
          <div className="space-y-1">
            {grp.items.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateSection(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#059669] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Top Fleet Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-3 flex items-center justify-between gap-3 font-sans antialiased">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-800 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="w-10 h-10 rounded-xl bg-[#059669] text-white flex items-center justify-center shrink-0">
            <Bike className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
              <span className="text-[#EA2825]">OYO</span>
              <span className="text-[#009640] ml-1">PASAL</span> · Fleet & Delivery Operations
            </h1>
            <p className="text-[11px] text-slate-500">
              {adminUser?.full_name} ({adminUser?.email}) · Live Multi-Vendor Dispatch
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin"
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-100 text-xs font-bold text-slate-800 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Admin Console</span>
          </Link>
          <button
            type="button"
            onClick={loadSectionData}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-100 text-xs font-bold text-[#059669] flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Sync</span>
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex relative">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-slate-200/80 p-4 overflow-y-auto">
          {SidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div className="w-64 bg-white border-r border-slate-200/80 p-4 overflow-y-auto">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/80">
                <span className="font-extrabold text-sm text-slate-900">Fleet Menu</span>
                <button type="button" onClick={() => setMobileMenuOpen(false)} className="p-1 text-slate-500">
                  <X className="w-4 h-4" />
                </button>
              </div>
              {SidebarContent}
            </div>
            <div className="flex-1 bg-black/60" onClick={() => setMobileMenuOpen(false)} />
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden space-y-6 pb-20">
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
              <span>{errorMsg}</span>
              <button type="button" onClick={loadSectionData} className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">
                Retry
              </button>
            </div>
          )}

          {/* 1. DASHBOARD */}
          {section === 'dashboard' && (
            <div className="space-y-6">
              {loading && !dashboard ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 animate-pulse">
                  {Array.from({ length: 11 }).map((_, i) => (
                    <div key={i} className="h-24 rounded-2xl bg-white border border-slate-200/80" />
                  ))}
                </div>
              ) : dashboard ? (
                <>
                  {/* 11 Clickable Database KPIs */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
                    {[
                      { label: 'Total Riders', val: dashboard.kpis.total_registered_riders, color: 'text-white', onClick: () => navigateSection('riders', 'ALL') },
                      { label: 'Online Riders', val: dashboard.kpis.online_riders, color: 'text-emerald-400', onClick: () => navigateSection('riders', 'ONLINE') },
                      { label: 'Offline Riders', val: dashboard.kpis.offline_riders, color: 'text-slate-400', onClick: () => navigateSection('riders', 'OFFLINE') },
                      { label: 'Available Riders', val: dashboard.kpis.available_riders, color: 'text-emerald-300', onClick: () => navigateSection('riders', 'AVAILABLE') },
                      { label: 'Busy Riders', val: dashboard.kpis.busy_riders, color: 'text-sky-400', onClick: () => navigateSection('riders', 'BUSY') },
                      { label: 'Pending Applications', val: dashboard.kpis.pending_rider_applications, color: 'text-amber-400', onClick: () => navigateSection('applications', 'PENDING') },
                      { label: 'Pending Assignments', val: dashboard.kpis.pending_delivery_assignments, color: 'text-amber-300', onClick: () => navigateSection('pending-assignments') },
                      { label: 'Active Deliveries', val: dashboard.kpis.active_deliveries, color: 'text-sky-400', onClick: () => navigateSection('active-deliveries') },
                      { label: 'Completed Today', val: dashboard.kpis.completed_deliveries_today, color: 'text-emerald-400', onClick: () => navigateSection('all-deliveries', 'DELIVERED') },
                      { label: 'Failed Deliveries', val: dashboard.kpis.failed_deliveries, color: 'text-rose-400', onClick: () => navigateSection('failed-deliveries') },
                      { label: 'Cancelled Deliveries', val: dashboard.kpis.cancelled_deliveries, color: 'text-rose-300', onClick: () => navigateSection('all-deliveries', 'CANCELLED') },
                    ].map((card) => (
                      <button
                        key={card.label}
                        type="button"
                        onClick={card.onClick}
                        className="text-left p-4 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200/80 hover:border-emerald-300 transition-colors cursor-pointer"
                      >
                        <p className="text-[11px] font-bold text-slate-500">{card.label}</p>
                        <p className={`text-2xl font-extrabold mt-1 tabular-nums ${card.color}`}>{card.val}</p>
                      </button>
                    ))}
                  </div>

                  {/* A. Delivery Performance + C. Operational Alerts */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
                      <h3 className="text-sm font-extrabold text-slate-900">Delivery Performance</h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                          <span className="text-slate-500 block">Total Created Today</span>
                          <span className="text-lg font-extrabold text-slate-900">{dashboard.performance.total_deliveries_today}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                          <span className="text-slate-500 block">Successful Deliveries</span>
                          <span className="text-lg font-extrabold text-[#059669]">{dashboard.performance.successful_deliveries}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                          <span className="text-slate-500 block">Failed Delivery Rate</span>
                          <span className="text-lg font-extrabold text-rose-600">{dashboard.performance.failed_delivery_rate}%</span>
                        </div>
                        <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                          <span className="text-slate-500 block">Avg Completion Time</span>
                          <span className="text-lg font-extrabold text-sky-700">{dashboard.performance.avg_completion_minutes}m</span>
                        </div>
                        <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                          <span className="text-slate-500 block">Avg Assignment Wait</span>
                          <span className="text-lg font-extrabold text-amber-700">{dashboard.performance.avg_assignment_wait_minutes}m</span>
                        </div>
                        <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                          <span className="text-slate-500 block">Rider Availability</span>
                          <span className="text-lg font-extrabold text-[#059669]">{dashboard.performance.rider_availability_pct}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-700" />
                          <span>Operational Alerts</span>
                        </h3>
                        <span className="text-[11px] text-slate-500">
                          Unassigned Ready: {dashboard.alert_counts.unassigned_ready_pickup} · Delayed: {dashboard.alert_counts.delayed_deliveries}
                        </span>
                      </div>
                      <div className="space-y-2 max-h-56 overflow-y-auto">
                        {!Array.isArray(dashboard.alerts) || dashboard.alerts.length === 0 ? (
                          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#059669]">
                            All active fleet operations are running within SLA thresholds.
                          </div>
                        ) : (
                          dashboard.alerts.map((al, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => navigateSection((al.section as FleetSection) || 'dispatch')}
                              className="w-full text-left p-3 rounded-xl bg-[#F8FAFC] border border-rose-200 hover:border-rose-700 text-xs flex items-start justify-between gap-2 cursor-pointer"
                            >
                              <div>
                                <p className="font-bold text-rose-600">{al.title}</p>
                                <p className="text-slate-500 mt-0.5">{al.detail}</p>
                              </div>
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-rose-50 text-rose-600 shrink-0">
                                {al.severity}
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* B. Recent Delivery Activity */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
                    <h3 className="text-sm font-extrabold text-slate-900">Recent Delivery Activity</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-slate-500 border-b border-slate-200/80">
                          <tr>
                            <th className="py-2.5 pr-3">Order / Sub-Order</th>
                            <th className="py-2.5 pr-3">Customer</th>
                            <th className="py-2.5 pr-3">Vendor / Store</th>
                            <th className="py-2.5 pr-3">Assigned Rider</th>
                            <th className="py-2.5 pr-3">Status</th>
                            <th className="py-2.5 pr-3">Last Update</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {(Array.isArray(dashboard.recent_activity) ? dashboard.recent_activity : []).map((act) => (
                            <tr
                              key={act.id}
                              onClick={() => setModalAssignmentId(act.id)}
                              className="hover:bg-slate-100 cursor-pointer"
                            >
                              <td className="py-2.5 pr-3">
                                <span className="font-bold text-slate-900 block">{act.order_number}</span>
                                <span className="text-[11px] tabular-nums text-sky-700">{act.sub_order_number}</span>
                              </td>
                              <td className="py-2.5 pr-3 text-slate-800">{act.customer}</td>
                              <td className="py-2.5 pr-3 text-slate-700">{act.vendor_store}</td>
                              <td className="py-2.5 pr-3">{act.rider_name}</td>
                              <td className="py-2.5 pr-3"><StatusBadge status={act.status} /></td>
                              <td className="py-2.5 pr-3 text-slate-500">
                                {act.updated_at ? new Date(act.updated_at).toLocaleString() : '—'}
                              </td>
                            </tr>
                          ))}
                          {(!Array.isArray(dashboard.recent_activity) || dashboard.recent_activity.length === 0) && (
                            <tr>
                              <td colSpan={6} className="py-8 text-center text-slate-500">No delivery assignments recorded yet.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          )}

          {/* 2. LIVE TRACKING */}
          {section === 'live-tracking' && (
            <FleetLiveMap
              riders={liveRiders}
              selectedRiderId={selectedMapRiderId}
              onSelectRider={setSelectedMapRiderId}
              loading={loading}
              staleThresholdSeconds={staleThreshold}
              onRefresh={loadSectionData}
            />
          )}

          {/* 3. DELIVERY DISPATCH */}
          {section === 'dispatch' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Multi-Vendor Delivery Dispatch Queue</h2>
                <p className="text-xs text-slate-500">
                  Each vendor sub-order is queued independently with its own pickup location, COD snapshot, and rider capacity validation.
                </p>
              </div>

              <div className="space-y-3">
                {dispatchQueue.map((asg) => (
                  <div key={asg.id} className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-3">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="tabular-nums font-bold text-sky-700 text-xs">{asg.assignment_number}</span>
                          <span className="font-extrabold text-slate-900 text-sm">{asg.order_number}</span>
                          <span className="text-xs text-slate-500">({asg.sub_order_number})</span>
                          <StatusBadge status={asg.status} />
                          <span className="text-xs tabular-nums text-[#059669]">
                            {formatPrice(Number(asg.order_value))} · {asg.payment_method}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700">
                          <strong>Pickup:</strong> {asg.pickup_store_name} ({asg.pickup_address || 'Store address'}) →{' '}
                          <strong>Dropoff:</strong> {asg.recipient_name} ({asg.recipient_phone}) · {asg.dropoff_address}
                        </p>
                        {asg.delivery_instructions && (
                          <p className="text-[11px] text-amber-700">Note: {asg.delivery_instructions}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={selectedRiderMap[asg.id] || eligibleRiders[0]?.id || ''}
                          onChange={(e) => setSelectedRiderMap((m) => ({ ...m, [asg.id]: e.target.value }))}
                          className="px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 max-w-xs"
                        >
                          {eligibleRiders.length === 0 ? (
                            <option value="">No approved riders available</option>
                          ) : (
                            eligibleRiders.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.full_name} ({r.is_online ? r.availability_status : 'OFFLINE'} · Load {r.active_count}/{r.max_active_assignments})
                              </option>
                            ))
                          )}
                        </select>
                        <button
                          type="button"
                          disabled={assigningId === asg.id || eligibleRiders.length === 0}
                          onClick={() => handleManualAssign(asg.id)}
                          className="px-3.5 py-2 rounded-xl bg-[#059669] hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                        >
                          {asg.agent_id ? 'Reassign' : 'Assign Rider'}
                        </button>
                        {!asg.agent_id && (
                          <button
                            type="button"
                            disabled={assigningId === asg.id}
                            onClick={() => handleAutoAssign(asg.id)}
                            className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Auto-Assign</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setModalAssignmentId(asg.id)}
                          className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {dispatchQueue.length === 0 && (
                  <div className="p-10 rounded-2xl bg-white border border-slate-200/80 text-center text-slate-500 text-sm">
                    No ready-for-pickup or pending delivery assignments in queue.
                  </div>
                )}
              </div>

              {preparingSuborders.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h3 className="text-xs font-extrabold text-slate-500">
                    Vendor Sub-Orders Currently Being Prepared ({preparingSuborders.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {preparingSuborders.map((sub) => (
                      <div key={sub.sub_order_id} className="p-3.5 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-between gap-3 text-xs">
                        <div>
                          <span className="font-bold text-slate-900 block">{sub.order_number} · {sub.sub_order_number}</span>
                          <span className="text-slate-500">{sub.store_name} · {formatPrice(sub.order_value)} ({sub.payment_method})</span>
                        </div>
                        <button
                          type="button"
                          disabled={assigningId === sub.sub_order_id || eligibleRiders.length === 0}
                          onClick={() => handleManualAssign(sub.sub_order_id, true)}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-600 text-slate-200 hover:text-white font-bold cursor-pointer shrink-0"
                        >
                          Pre-Assign
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. RIDER MANAGEMENT */}
          {section === 'riders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Rider Fleet Management ({riderTotal})</h2>
                  <p className="text-xs text-slate-500">Search by name, phone, or Rider ID; inspect KYC profiles, performance, and account status.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={riderSearch}
                      onChange={(e) => {
                        setRiderSearch(e.target.value);
                        setRiderPage(1);
                      }}
                      placeholder="Search name, phone, Rider ID..."
                      className="pl-8 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 w-60"
                    />
                  </div>
                  <select
                    value={riderStatusFilter}
                    onChange={(e) => {
                      setRiderStatusFilter(e.target.value);
                      setRiderPage(1);
                    }}
                    className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900"
                  >
                    <option value="ALL">All Riders</option>
                    <option value="ONLINE">Online</option>
                    <option value="OFFLINE">Offline</option>
                    <option value="AVAILABLE">Available</option>
                    <option value="BUSY">Busy</option>
                    <option value="ACTIVE">Active Account</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="SUSPENDED">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8FAFC] text-slate-500">
                    <tr>
                      <th className="p-3">Rider ID / Name</th>
                      <th className="p-3">Contact</th>
                      <th className="p-3">Vehicle</th>
                      <th className="p-3">Availability</th>
                      <th className="p-3">Verification / Account</th>
                      <th className="p-3">Deliveries</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ridersList.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-100">
                        <td className="p-3">
                          <span className="tabular-nums text-sky-700 block">{r.rider_code}</span>
                          <span className="font-bold text-slate-900">{r.full_name}</span>
                        </td>
                        <td className="p-3">
                          <span className="block text-slate-800">{r.phone}</span>
                          <span className="text-slate-500">{r.email}</span>
                        </td>
                        <td className="p-3 text-slate-700">
                          {r.vehicle_type} · {r.vehicle_number}
                        </td>
                        <td className="p-3">
                          <StatusBadge status={r.is_online ? r.availability_status : 'OFFLINE'} />
                        </td>
                        <td className="p-3 space-x-1">
                          <StatusBadge status={r.verification_status} />
                          <StatusBadge status={r.account_status} />
                        </td>
                        <td className="p-3">
                          <span className="text-[#059669] font-bold">{r.total_deliveries}</span> /{' '}
                          <span className="text-rose-600">{r.failed_deliveries} failed</span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            onClick={() => setModalRiderId(r.id)}
                            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-100 text-sky-700 font-bold cursor-pointer"
                          >
                            View Profile
                          </button>
                        </td>
                      </tr>
                    ))}
                    {ridersList.length === 0 && (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-slate-500">
                          No matching riders found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {riderTotal > 20 && (
                <div className="flex justify-end gap-2 text-xs">
                  <button disabled={riderPage <= 1} onClick={() => setRiderPage((p) => p - 1)} className="px-3 py-1.5 rounded-lg bg-white border border-slate-200/80 disabled:opacity-40 cursor-pointer">Prev</button>
                  <span className="px-3 py-1.5 text-slate-500">Page {riderPage}</span>
                  <button disabled={riderPage * 20 >= riderTotal} onClick={() => setRiderPage((p) => p + 1)} className="px-3 py-1.5 rounded-lg bg-white border border-slate-200/80 disabled:opacity-40 cursor-pointer">Next</button>
                </div>
              )}
            </div>
          )}

          {/* 5. RIDER APPLICATIONS */}
          {section === 'applications' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Rider Onboarding Applications ({appTotal})</h2>
                  <p className="text-xs text-slate-500">Verify identity, driving license, and bluebook documents before granting Rider Portal access.</p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={appSearch}
                    onChange={(e) => {
                      setAppSearch(e.target.value);
                      setAppPage(1);
                    }}
                    placeholder="Search reference, name, phone..."
                    className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 w-56"
                  />
                  <select
                    value={appStatusFilter}
                    onChange={(e) => {
                      setAppStatusFilter(e.target.value);
                      setAppPage(1);
                    }}
                    className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900"
                  >
                    <option value="ALL">All Applications</option>
                    <option value="PENDING">Pending</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="INVITATION_SENT">Invitation Sent</option>
                    <option value="ACTIVE">Activated</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {applications.map((app) => (
                  <div key={app.id} className="p-4 rounded-2xl bg-white border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="tabular-nums text-xs text-sky-700 font-bold">{app.application_number}</span>
                        <span className="font-extrabold text-slate-900 text-sm">{app.full_name}</span>
                        <StatusBadge status={app.status} />
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {app.email} · {app.phone} · {app.vehicle_type} ({app.vehicle_number}) · License {app.license_number} · {app.documents_count || 0} doc(s)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setModalAppId(app.id)}
                      className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      Review & Verify KYC
                    </button>
                  </div>
                ))}
                {applications.length === 0 && (
                  <div className="p-10 rounded-2xl bg-white border border-slate-200/80 text-center text-slate-500 text-sm">
                    No rider onboarding applications match this filter.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. DELIVERIES LISTS */}
          {['all-deliveries', 'pending-assignments', 'active-deliveries', 'failed-deliveries'].includes(section) && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-extrabold text-slate-900">
                  {section === 'pending-assignments'
                    ? 'Pending Assignments'
                    : section === 'active-deliveries'
                    ? 'Active Deliveries'
                    : section === 'failed-deliveries'
                    ? 'Failed & Returned Deliveries'
                    : 'All Deliveries'}{' '}
                  ({deliveryTotal})
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={deliverySearch}
                    onChange={(e) => {
                      setDeliverySearch(e.target.value);
                      setDeliveryPage(1);
                    }}
                    placeholder="Search order, assignment, rider..."
                    className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 w-56"
                  />
                  {section === 'all-deliveries' && (
                    <select
                      value={deliveryStatusFilter}
                      onChange={(e) => {
                        setDeliveryStatusFilter(e.target.value);
                        setDeliveryPage(1);
                      }}
                      className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900"
                    >
                      <option value="ALL">All Statuses</option>
                      <option value="PENDING_ASSIGNMENT">Pending Assignment</option>
                      <option value="ASSIGNED_TO_RIDER">Assigned to Rider</option>
                      <option value="RIDER_ACCEPTED">Rider Accepted</option>
                      <option value="PICKED_UP">Picked Up</option>
                      <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="DELIVERY_FAILED">Failed</option>
                      <option value="RETURN_TO_VENDOR">Return to Vendor</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                {deliveries.map((d) => (
                  <div key={d.id} className="p-4 rounded-2xl bg-white border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="tabular-nums text-xs text-sky-700 font-bold">{d.assignment_number}</span>
                        <span className="font-extrabold text-slate-900 text-sm">{d.order_number}</span>
                        <StatusBadge status={d.status} />
                        <span className="text-xs text-[#059669] tabular-nums">
                          {formatPrice(Number(d.order_value))} ({d.payment_method})
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        Store: <strong className="text-slate-800">{d.pickup_store_name}</strong> → Dropoff:{' '}
                        <strong className="text-slate-800">{d.recipient_name}</strong> ({d.dropoff_address}) · Rider:{' '}
                        <strong className="text-slate-900">{d.rider_name || 'Unassigned'}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setModalAssignmentId(d.id)}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-100 text-xs font-bold text-sky-700 cursor-pointer shrink-0"
                    >
                      Manage / History
                    </button>
                  </div>
                ))}
                {deliveries.length === 0 && (
                  <div className="p-10 rounded-2xl bg-white border border-slate-200/80 text-center text-slate-500 text-sm">
                    No deliveries found for this filter.
                  </div>
                )}
              </div>

              {deliveryTotal > 20 && (
                <div className="flex justify-end gap-2 text-xs">
                  <button disabled={deliveryPage <= 1} onClick={() => setDeliveryPage((p) => p - 1)} className="px-3 py-1.5 rounded-lg bg-white border border-slate-200/80 disabled:opacity-40 cursor-pointer">Prev</button>
                  <span className="px-3 py-1.5 text-slate-500">Page {deliveryPage}</span>
                  <button disabled={deliveryPage * 20 >= deliveryTotal} onClick={() => setDeliveryPage((p) => p + 1)} className="px-3 py-1.5 rounded-lg bg-white border border-slate-200/80 disabled:opacity-40 cursor-pointer">Next</button>
                </div>
              )}
            </div>
          )}

          {/* 7. FINANCE */}
          {(section === 'earnings' || section === 'cod' || section === 'settlements') && (
            <FleetFinanceSection
              mode={section}
              earnings={earnings}
              settlements={codSettlements}
              onRefresh={loadSectionData}
              showToast={showToast}
              formatPrice={formatPrice}
            />
          )}

          {/* 8. ANALYTICS & REPORTS */}
          {(section === 'reports' || section === 'performance') && (
            <FleetReportsSection
              reports={reportsData}
              riders={ridersList}
              filters={reportFilters}
              setFilters={setReportFilters}
              onRefresh={loadSectionData}
              showToast={showToast}
              formatPrice={formatPrice}
            />
          )}

          {/* 9. NOTIFICATIONS */}
          {section === 'notifications' && (
            <FleetNotificationsSection
              notifications={notifications}
              onRefresh={loadSectionData}
              showToast={showToast}
            />
          )}

          {/* 10. SETTINGS */}
          {section === 'settings' && (
            <FleetSettingsSection
              settingsData={settingsData}
              setSettingsData={setSettingsData}
              saving={savingSettings}
              onSave={async () => {
                if (!settingsData) return;
                setSavingSettings(true);
                try {
                  const res = await deliveryService.updateAdminSettings(settingsData);
                  setSettingsData(res.settings);
                  showToast('Delivery settings updated', 'success');
                } catch (err: any) {
                  showToast(err?.message || 'Failed saving settings', 'error');
                } finally {
                  setSavingSettings(false);
                }
              }}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <RiderProfileModal
        riderId={modalRiderId}
        onClose={() => setModalRiderId(null)}
        onUpdated={loadSectionData}
        showToast={showToast}
        formatPrice={formatPrice}
      />
      <ApplicationReviewModal
        applicationId={modalAppId}
        onClose={() => setModalAppId(null)}
        onReviewed={loadSectionData}
        showToast={showToast}
      />
      <AssignmentDetailModal
        assignmentId={modalAssignmentId}
        onClose={() => setModalAssignmentId(null)}
        onUpdated={loadSectionData}
        showToast={showToast}
        formatPrice={formatPrice}
      />
    </div>
  );
}
