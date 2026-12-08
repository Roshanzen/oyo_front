import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Bike,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  Crosshair,
  ExternalLink,
  History,
  LifeBuoy,
  LogOut,
  MapPin,
  Menu,
  Navigation,
  Package,
  Phone,
  RefreshCw,
  ShieldAlert,
  Truck,
  User,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context';
import { deliveryService, notificationService, supportService } from '../../services';
import {
  CODSettlementRecord,
  FleetAssignment,
  FleetRider,
  NotificationItem,
  RiderEarningRecord,
} from '../../types';
import { isUserAdmin, isUserRider } from '../../utils';
import RiderActiveMap from '../../components/delivery/rider/RiderActiveMap';
import { ProtectedDocCard } from '../../components/delivery/admin/FleetModals';

type RiderTab =
  | 'dashboard'
  | 'assignments'
  | 'active'
  | 'history'
  | 'earnings'
  | 'cod'
  | 'notifications'
  | 'profile'
  | 'support';

const RIDER_TABS: Array<{ id: RiderTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: Bike },
  { id: 'assignments', label: 'My Assignments', icon: ClipboardList },
  { id: 'active', label: 'Active Delivery', icon: Navigation },
  { id: 'history', label: 'Delivery History', icon: History },
  { id: 'earnings', label: 'Earnings', icon: Wallet },
  { id: 'cod', label: 'COD Summary', icon: CreditCard },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'support', label: 'Support', icon: LifeBuoy },
];

const FAILURE_REASONS = [
  { value: 'CUSTOMER_UNAVAILABLE', label: 'Customer Unavailable' },
  { value: 'INCORRECT_ADDRESS', label: 'Incorrect Delivery Address' },
  { value: 'CUSTOMER_UNREACHABLE', label: 'Customer Unreachable' },
  { value: 'LOCATION_INACCESSIBLE', label: 'Delivery Location Inaccessible' },
  { value: 'OTHER', label: 'Other Reason (Explanation Required)' },
];

export default function RiderPortalPage() {
  const { user, loginRider, logoutCustomer, showToast, formatPrice } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<RiderTab>(
    ((searchParams.get('tab') as RiderTab) || 'dashboard')
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auth form state (no hardcoded credentials)
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Rider data
  const [loading, setLoading] = useState(false);
  const [rider, setRider] = useState<FleetRider | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [earningsSummary, setEarningsSummary] = useState<any>(null);
  const [earningsList, setEarningsList] = useState<RiderEarningRecord[]>([]);
  const [codPendingAmt, setCodPendingAmt] = useState(0);
  const [codSummary, setCodSummary] = useState<any>(null);
  const [unsettledCod, setUnsettledCod] = useState<FleetAssignment[]>([]);
  const [codSettlements, setCodSettlements] = useState<CODSettlementRecord[]>([]);
  const [selectedCodIds, setSelectedCodIds] = useState<string[]>([]);
  const [codRemarks, setCodRemarks] = useState('');
  const [activeAssignments, setActiveAssignments] = useState<FleetAssignment[]>([]);
  const [allAssignments, setAllAssignments] = useState<FleetAssignment[]>([]);
  const [historyAssignments, setHistoryAssignments] = useState<FleetAssignment[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Support ticket state
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [sendingSupport, setSendingSupport] = useState(false);

  // Device GPS state (never simulated)
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'tracking' | 'denied' | 'unavailable'>('idle');
  const [gpsIntervalSec, setGpsIntervalSec] = useState(15);
  const [deviceLat, setDeviceLat] = useState<number | null>(null);
  const [deviceLng, setDeviceLng] = useState<number | null>(null);
  const [gpsCoords, setGpsCoords] = useState<Record<string, { lat: string; lng: string; speed: string; eta: string }>>({});
  const lastPushRef = useRef<number>(0);

  // Action Modals
  const [rejectModalId, setRejectModalId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [completeModalAsg, setCompleteModalAsg] = useState<FleetAssignment | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [proofNotes, setProofNotes] = useState('');
  const [proofPhoto, setProofPhoto] = useState<File | null>(null);
  const [codCollected, setCodCollected] = useState(true);
  const [failedModalAsg, setFailedModalAsg] = useState<FleetAssignment | null>(null);
  const [failReason, setFailReason] = useState('CUSTOMER_UNAVAILABLE');
  const [failExplanation, setFailExplanation] = useState('');
  const [returnToVendor, setReturnToVendor] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  const isRider = isUserRider(user);
  const isAdmin = isUserAdmin(user);

  const switchTab = (tab: RiderTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    setSearchParams({ tab });
  };

  const loadWorkspace = useCallback(async () => {
    if (!isRider) return;
    setLoading(true);
    try {
      const [dashRes, asgRes, histRes] = await Promise.all([
        deliveryService.getRiderDashboard(),
        deliveryService.getRiderAssignments({ scope: 'active' }),
        deliveryService.getRiderAssignments({ scope: 'history' }),
      ]);
      setRider(dashRes.rider);
      setStats(dashRes.stats);
      setEarningsSummary(dashRes.earnings);
      setCodPendingAmt(dashRes.cod_pending_settlement);
      setGpsIntervalSec(dashRes.gps_update_interval_seconds || 15);
      setActiveAssignments(dashRes.active_assignments || []);
      setAllAssignments(asgRes.results || []);
      setHistoryAssignments(histRes.results || []);
      if (dashRes.rider.current_lat !== null && dashRes.rider.current_lng !== null) {
        setDeviceLat(Number(dashRes.rider.current_lat));
        setDeviceLng(Number(dashRes.rider.current_lng));
      }

      if (activeTab === 'earnings') {
        const eRes = await deliveryService.getRiderEarnings();
        setEarningsSummary(eRes.summary);
        setEarningsList(eRes.results || []);
      } else if (activeTab === 'cod') {
        const cRes = await deliveryService.getRiderCODSummary();
        setCodSummary(cRes.summary);
        setUnsettledCod(cRes.unsettled_assignments || []);
        setCodSettlements(cRes.settlements || []);
      } else if (activeTab === 'notifications') {
        const nRes = await notificationService.getNotifications();
        setNotifications(nRes.results || []);
      }
    } catch (err: any) {
      showToast(err?.message || 'Unable to load rider workspace', 'error');
    } finally {
      setLoading(false);
    }
  }, [isRider, activeTab, showToast]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  // Real Device Geolocation GPS Watcher (only when rider is Online & Location Sharing enabled)
  useEffect(() => {
    if (!isRider || !rider?.is_online || !rider?.location_sharing_enabled) {
      setGpsStatus('idle');
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('unavailable');
      return;
    }

    setGpsStatus('tracking');
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const speedKmh = pos.coords.speed ? Math.max(0, pos.coords.speed * 3.6) : 0;
        setDeviceLat(lat);
        setDeviceLng(lng);
        setGpsStatus('tracking');

        const now = Date.now();
        if (now - lastPushRef.current >= Math.max(5000, gpsIntervalSec * 1000)) {
          lastPushRef.current = now;
          deliveryService
            .pushRiderLocation({
              lat,
              lng,
              speed_kmh: Number(speedKmh.toFixed(1)),
              heading: pos.coords.heading,
              accuracy_meters: pos.coords.accuracy,
              assignment_id: activeAssignments[0]?.id,
            })
            .catch(() => {});
        }
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGpsStatus('denied');
        } else {
          setGpsStatus('unavailable');
        }
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [isRider, rider?.is_online, rider?.location_sharing_enabled, gpsIntervalSec, activeAssignments[0]?.id]);

  // Adaptive REST polling for new assignments
  useEffect(() => {
    if (!isRider) return;
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadWorkspace();
      }
    }, 20000);
    return () => clearInterval(id);
  }, [isRider, loadWorkspace]);

  const handleToggleOnline = async () => {
    if (!rider) return;
    try {
      const nextOnline = !rider.is_online;
      await deliveryService.updateRiderAvailability({
        is_online: nextOnline,
        availability_status: nextOnline ? 'AVAILABLE' : 'OFFLINE',
      });
      showToast(nextOnline ? 'You are now ONLINE and available for dispatch' : 'You are now OFFLINE', 'info');
      await loadWorkspace();
    } catch (err: any) {
      showToast(err?.message || 'Unable to change availability', 'error');
    }
  };

  const handleManualGpsPing = (assignmentId?: string, overrideCoords?: { lat: number; lng: number; speed?: number }) => {
    if (overrideCoords && Number.isFinite(overrideCoords.lat) && Number.isFinite(overrideCoords.lng)) {
      deliveryService
        .pushRiderLocation({
          lat: overrideCoords.lat,
          lng: overrideCoords.lng,
          speed_kmh: overrideCoords.speed || 0,
          assignment_id: assignmentId,
        })
        .then(() => {
          showToast('GPS coordinates transmitted', 'success');
          loadWorkspace();
        })
        .catch((err) => showToast(err?.message || 'Failed transmitting GPS', 'error'));
      return;
    }

    if (!navigator.geolocation) {
      setGpsStatus('unavailable');
      showToast('Device geolocation is not supported by this browser.', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setDeviceLat(lat);
        setDeviceLng(lng);
        setGpsStatus('tracking');
        deliveryService
          .pushRiderLocation({
            lat,
            lng,
            speed_kmh: pos.coords.speed ? Number((pos.coords.speed * 3.6).toFixed(1)) : 0,
            heading: pos.coords.heading,
            accuracy_meters: pos.coords.accuracy,
            assignment_id: assignmentId,
          })
          .then(() => {
            showToast(`GPS transmitted (${lat.toFixed(5)}, ${lng.toFixed(5)})`, 'success');
            loadWorkspace();
          })
          .catch((err) => showToast(err?.message || 'GPS upload failed', 'error'));
      },
      (err) => {
        setGpsStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable');
        showToast('Location permission denied or unavailable on this device.', 'error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Unauthenticated or Non-Rider Gate
  if (!user || !isRider) {
    return (
      <div className="min-h-screen w-full bg-[#F8FAFC] text-slate-900 py-10 px-4">
        <div className="max-w-lg mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Storefront</span>
            </Link>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-[#059669] border border-emerald-200">
              OyoPasal Delivery Fleet
            </span>
          </div>

          {user && isAdmin && (
            <div className="p-5 rounded-2xl bg-sky-50 border border-sky-700 space-y-3">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h2 className="text-sm font-extrabold text-slate-900">Signed in as Administrator ({user.email})</h2>
                  <p className="text-xs text-slate-700">
                    This route (<code className="text-sky-700">/rider</code>) is strictly the personal Rider Portal. To manage riders, live GPS map, dispatch, COD, and delivery reports, open the <strong>Admin Fleet Console</strong>.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/admin/fleet"
                  className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-emerald-500 text-white text-xs font-bold"
                >
                  Open Admin Fleet Console →
                </Link>
                <button
                  type="button"
                  onClick={logoutCustomer}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-100 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  Sign Out to Log In as Rider
                </button>
              </div>
            </div>
          )}

          {user && !isAdmin && (
            <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 space-y-3">
              <p className="text-xs text-rose-700 font-semibold">
                Your current session ({user.email}) does not have an approved Delivery Rider account. Rider accounts are separated from Customer and Vendor accounts.
              </p>
              <button
                type="button"
                onClick={logoutCustomer}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
              >
                Sign Out Current Account
              </button>
            </div>
          )}

          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-[#059669]/20 text-[#059669] flex items-center justify-center mx-auto border border-emerald-500/30">
                <Bike className="w-7 h-7" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                <span className="text-[#EA2825]">OYO</span>
                <span className="text-[#009640] ml-1">PASAL</span> Rider Portal
              </h1>
              <p className="text-xs text-slate-500">
                Sign in with your approved Delivery Rider credentials to receive dispatches, share live GPS, and verify doorstep deliveries.
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {authError}
              </div>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setAuthError('');
                setAuthLoading(true);
                try {
                  await loginRider({ phone_or_email: identifier.trim(), password });
                } catch (err: any) {
                  setAuthError(err?.message || 'Unable to sign in');
                } finally {
                  setAuthLoading(false);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Rider Email or Phone</label>
                <input
                  required
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter your registered rider email or phone"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Password</label>
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-[#059669] hover:bg-emerald-500 text-white font-bold text-sm cursor-pointer"
              >
                {authLoading ? 'Signing in...' : 'Sign In to Rider Portal'}
              </button>
            </form>

            <div className="pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
              <Link to="/rider/apply" className="text-[#059669] hover:text-emerald-300 font-bold">
                Apply to Become a Rider →
              </Link>
              <Link to="/rider/track" className="text-sky-700 hover:text-sky-300 font-semibold">
                Track Existing Application
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const primaryActive =
    activeAssignments.find((a) => ['OUT_FOR_DELIVERY', 'ARRIVED_AT_CUSTOMER', 'PICKED_UP', 'ARRIVED_AT_PICKUP', 'RIDER_ACCEPTED'].includes(a.status)) ||
    activeAssignments[0] ||
    null;

  const renderAssignmentActions = (a: FleetAssignment) => {
    const coords = deviceLat !== null && deviceLng !== null ? { lat: deviceLat, lng: deviceLng } : undefined;
    return (
      <div className="flex flex-wrap items-center gap-2">
        {a.status === 'ASSIGNED_TO_RIDER' && (
          <>
            <button
              type="button"
              onClick={async () => {
                await deliveryService.acceptRiderAssignment(a.id);
                showToast('Assignment accepted', 'success');
                loadWorkspace();
              }}
              className="px-3 py-1.5 rounded-xl bg-[#059669] hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
            >
              Accept Assignment
            </button>
            <button
              type="button"
              onClick={() => {
                setRejectModalId(a.id);
                setRejectReason('');
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold cursor-pointer"
            >
              Reject
            </button>
          </>
        )}

        {a.status === 'RIDER_ACCEPTED' && (
          <>
            {a.pickup_lat && a.pickup_lng && (
              <a
                href={`https://www.openstreetmap.org/directions?to=${a.pickup_lat}%2C${a.pickup_lng}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-xl bg-slate-100 text-sky-700 text-xs font-bold flex items-center gap-1"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Navigate to Store
              </a>
            )}
            <button
              type="button"
              onClick={async () => {
                await deliveryService.markRiderArrivedPickup(a.id, coords);
                showToast('Arrived at Pickup Store', 'info');
                loadWorkspace();
              }}
              className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
            >
              Arrived at Store
            </button>
          </>
        )}

        {['RIDER_ACCEPTED', 'ARRIVED_AT_PICKUP'].includes(a.status) && (
          <button
            type="button"
            onClick={async () => {
              await deliveryService.confirmRiderPickup(a.id, coords);
              showToast('Pickup confirmed', 'success');
              loadWorkspace();
            }}
            className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold cursor-pointer"
          >
            Confirm Pickup
          </button>
        )}

        {a.status === 'PICKED_UP' && (
          <button
            type="button"
            onClick={async () => {
              await deliveryService.startRiderDelivery(a.id, coords);
              showToast('Delivery started — OTP sent to customer', 'success');
              loadWorkspace();
            }}
            className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
          >
            Start Delivery
          </button>
        )}

        {['OUT_FOR_DELIVERY', 'ARRIVED_AT_CUSTOMER'].includes(a.status) && (
          <>
            {a.dropoff_lat && a.dropoff_lng && (
              <a
                href={`https://www.openstreetmap.org/directions?to=${a.dropoff_lat}%2C${a.dropoff_lng}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-xl bg-slate-100 text-sky-700 text-xs font-bold flex items-center gap-1"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Navigate to Customer
              </a>
            )}
            {a.status === 'OUT_FOR_DELIVERY' && (
              <button
                type="button"
                onClick={async () => {
                  await deliveryService.markRiderArrivedCustomer(a.id, coords);
                  showToast('Marked Arrived at Customer', 'info');
                  loadWorkspace();
                }}
                className="px-3 py-1.5 rounded-xl bg-sky-700 hover:bg-sky-600 text-white text-xs font-bold cursor-pointer"
              >
                Arrived at Customer
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setCompleteModalAsg(a);
                setOtpCode('');
                setRecipientName(a.recipient_name || '');
                setProofNotes('');
                setProofPhoto(null);
                setCodCollected(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-[#059669] hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Complete Delivery
            </button>
            <button
              type="button"
              onClick={() => {
                setFailedModalAsg(a);
                setFailReason('CUSTOMER_UNAVAILABLE');
                setFailExplanation('');
                setReturnToVendor(false);
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold cursor-pointer"
            >
              Report Failed
            </button>
          </>
        )}
      </div>
    );
  };

  const SidebarNav = (
    <div className="flex flex-col justify-between h-full">
      <div className="space-y-1 overflow-y-auto pr-0.5">
        {RIDER_TABS.map((tItem) => {
          const Icon = tItem.icon;
          const active = activeTab === tItem.id;
          return (
            <button
              key={tItem.id}
              type="button"
              onClick={() => switchTab(tItem.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                active ? 'bg-[#059669] text-white' : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tItem.label}</span>
              </span>
              {tItem.id === 'notifications' && (stats?.unread_notifications || 0) > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px]">
                  {stats.unread_notifications}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-200/80 shrink-0">
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            logoutCustomer();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Top Rider Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setMobileMenuOpen((v) => !v)} className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-800 cursor-pointer">
            <Menu className="w-5 h-5" />
          </button>
          <div className="w-10 h-10 rounded-xl bg-[#059669] flex items-center justify-center text-white shrink-0">
            <Bike className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-extrabold text-slate-900">
              {rider?.full_name || user.full_name} · <span className="text-sky-700 tabular-nums text-xs">{rider?.rider_code}</span>
            </h1>
            <p className="text-[11px] text-slate-500">
              {rider ? `${rider.vehicle_type} · ${rider.vehicle_number}` : 'Rider Console'} · GPS:{' '}
              <span className={gpsStatus === 'tracking' ? 'text-[#059669] font-bold' : gpsStatus === 'denied' ? 'text-rose-600 font-bold' : 'text-slate-500'}>
                {gpsStatus.toUpperCase()}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {rider && (
            <button
              type="button"
              onClick={handleToggleOnline}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer border ${
                rider.is_online
                  ? 'bg-emerald-50 text-[#059669] border-emerald-200'
                  : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {rider.is_online ? `● ONLINE (${rider.availability_status})` : '○ OFFLINE — Go Online'}
            </button>
          )}
          <button
            type="button"
            onClick={loadWorkspace}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Sync</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex relative">
        <aside className="hidden lg:flex flex-col w-60 shrink-0 sticky top-[65px] h-[calc(100vh-65px)] bg-white border-r border-slate-200/80 p-4">
          {SidebarNav}
        </aside>

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div className="w-60 bg-white border-r border-slate-200/80 p-4 flex flex-col h-full">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/80 shrink-0">
                <span className="font-bold text-sm">Rider Menu</span>
                <button type="button" onClick={() => setMobileMenuOpen(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0">{SidebarNav}</div>
            </div>
            <div className="flex-1 bg-black/60" onClick={() => setMobileMenuOpen(false)} />
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 pb-20">
          {gpsStatus === 'denied' && rider?.is_online && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Browser location permission was denied. Enable GPS permission in browser settings so Fleet Dispatch and Customers can see live tracking.</span>
            </div>
          )}

          {/* 1. DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
                  <p className="text-xs text-slate-500">Pending Requests</p>
                  <p className="text-2xl font-extrabold text-amber-700 mt-1">{stats?.pending_requests || 0}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
                  <p className="text-xs text-slate-500">Active Assignments</p>
                  <p className="text-2xl font-extrabold text-sky-700 mt-1">{stats?.active_assignments || 0}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
                  <p className="text-xs text-slate-500">Completed Today</p>
                  <p className="text-2xl font-extrabold text-[#059669] mt-1">{stats?.today_completed || 0}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
                  <p className="text-xs text-slate-500">Today's Earnings</p>
                  <p className="text-2xl font-extrabold text-[#059669] mt-1">{formatPrice(earningsSummary?.daily || 0)}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
                  <p className="text-xs text-slate-500">Pending COD Cash</p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">{formatPrice(codPendingAmt)}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900">Active & Assigned Deliveries ({activeAssignments.length})</h2>
                  <button
                    type="button"
                    onClick={() => handleManualGpsPing(primaryActive?.id)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-100 text-xs font-bold text-sky-700 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Crosshair className="w-3.5 h-3.5" /> Broadcast Device GPS
                  </button>
                </div>
                {activeAssignments.length === 0 ? (
                  <div className="p-10 rounded-2xl bg-white border border-slate-200/80 text-center text-slate-500 text-sm">
                    No active delivery assignments right now. Toggle Online above to receive dispatch requests.
                  </div>
                ) : (
                  activeAssignments.map((a) => (
                    <div key={a.id} className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="tabular-nums text-xs text-sky-700 font-bold">{a.assignment_number}</span>
                          <span className="font-extrabold text-slate-900 text-sm">{a.order_number}</span>
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">
                            {a.status}
                          </span>
                          <span className="text-xs text-[#059669] tabular-nums">
                            {a.payment_method} {Number(a.cod_amount) > 0 ? `· Collect ${formatPrice(Number(a.cod_amount))}` : ''}
                          </span>
                        </div>
                        {renderAssignmentActions(a)}
                      </div>
                      <p className="text-xs text-slate-700">
                        <strong>Pickup:</strong> {a.pickup_store_name} ({a.pickup_address}) →{' '}
                        <strong>Customer:</strong> {a.recipient_name} ({a.recipient_phone}) · {a.dropoff_address}
                      </p>
                      {a.delivery_instructions && (
                        <p className="text-[11px] text-amber-700">Instructions: {a.delivery_instructions}</p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 2. MY ASSIGNMENTS & 3. ACTIVE DELIVERY */}
          {(activeTab === 'assignments' || activeTab === 'active') && (
            <div className="space-y-5">
              <h2 className="text-lg font-extrabold text-slate-900">
                {activeTab === 'active' ? 'Active Delivery Mission & Live Telemetry' : 'My Assigned Deliveries'}
              </h2>
              {(activeTab === 'active' ? (primaryActive ? [primaryActive] : []) : allAssignments).map((a) => {
                const defaultDraft = {
                  lat: a.current_lat ? String(a.current_lat) : '',
                  lng: a.current_lng ? String(a.current_lng) : '',
                  speed: String(a.current_speed_kmh ?? ''),
                  eta: String(a.eta_minutes ?? ''),
                };
                const draft = { ...defaultDraft, ...(gpsCoords[a.id] || {}) };
                return (
                  <div key={a.id} className="p-5 rounded-3xl bg-white border border-slate-200/80 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="tabular-nums text-xs text-sky-700 font-bold">{a.assignment_number}</span>
                          <span className="font-extrabold text-slate-900">{a.order_number}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-50 text-sky-700">{a.status}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          Pickup: <strong>{a.pickup_store_name}</strong> ({a.pickup_address}) → Customer: <strong>{a.recipient_name}</strong> ({a.dropoff_address}) · <Phone className="w-3 h-3 inline" /> {a.recipient_phone}
                        </p>
                      </div>
                      {renderAssignmentActions(a)}
                    </div>

                    {activeTab === 'active' && (
                      <RiderActiveMap assignment={a} riderLat={deviceLat} riderLng={deviceLng} />
                    )}

                    {/* Controlled Device Telemetry / Manual Fallback */}
                    <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="text-xs font-bold text-[#059669] flex items-center gap-1.5">
                          <Navigation className="w-3.5 h-3.5" />
                          Real Device GPS Telemetry
                        </span>
                        <button
                          type="button"
                          onClick={() => handleManualGpsPing(a.id)}
                          className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-100 text-xs font-bold text-sky-700 flex items-center gap-1 cursor-pointer"
                        >
                          <Crosshair className="w-3.5 h-3.5" />
                          <span>Use Device GPS</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        <input
                          type="text"
                          value={draft.lat ?? ''}
                          onChange={(e) => setGpsCoords((p) => ({ ...p, [a.id]: { ...draft, lat: e.target.value } }))}
                          placeholder="Latitude"
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs tabular-nums text-slate-900"
                        />
                        <input
                          type="text"
                          value={draft.lng ?? ''}
                          onChange={(e) => setGpsCoords((p) => ({ ...p, [a.id]: { ...draft, lng: e.target.value } }))}
                          placeholder="Longitude"
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs tabular-nums text-slate-900"
                        />
                        <input
                          type="number"
                          value={draft.speed ?? ''}
                          onChange={(e) => setGpsCoords((p) => ({ ...p, [a.id]: { ...draft, speed: e.target.value } }))}
                          placeholder="Speed km/h"
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs tabular-nums text-slate-900"
                        />
                        <input
                          type="number"
                          value={draft.eta ?? ''}
                          onChange={(e) => setGpsCoords((p) => ({ ...p, [a.id]: { ...draft, eta: e.target.value } }))}
                          placeholder="ETA min"
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs tabular-nums text-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() => handleManualGpsPing(a.id, { lat: Number(draft.lat), lng: Number(draft.lng), speed: Number(draft.speed) })}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                        >
                          Transmit GPS
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              {(activeTab === 'active' ? !primaryActive : allAssignments.length === 0) && (
                <div className="p-10 rounded-2xl bg-white border border-slate-200/80 text-center text-slate-500 text-sm">
                  No active delivery assignments found.
                </div>
              )}
            </div>
          )}

          {/* 4. HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">Delivery History ({historyAssignments.length})</h2>
              <div className="space-y-2.5">
                {historyAssignments.map((h) => (
                  <div key={h.id} className="p-4 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="tabular-nums text-sky-700 font-bold">{h.assignment_number}</span>
                      <span className="font-bold text-slate-900 ml-2">{h.order_number}</span>
                      <p className="text-slate-500 mt-0.5">{h.pickup_store_name} → {h.dropoff_address}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-[#059669] block">{h.status}</span>
                      <span className="text-slate-500">{h.completed_at ? new Date(h.completed_at).toLocaleString() : new Date(h.updated_at).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
                {historyAssignments.length === 0 && (
                  <div className="p-10 rounded-2xl bg-white border border-slate-200/80 text-center text-slate-500 text-sm">
                    No past delivery history yet.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 5. EARNINGS */}
          {activeTab === 'earnings' && (
            <div className="space-y-5">
              <h2 className="text-lg font-extrabold text-slate-900">Delivery Earnings & Commission Summary</h2>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { label: 'Today', val: formatPrice(earningsSummary?.daily || 0) },
                  { label: 'This Week', val: formatPrice(earningsSummary?.weekly || 0) },
                  { label: 'This Month', val: formatPrice(earningsSummary?.monthly || 0) },
                  { label: 'Pending Payout', val: formatPrice(earningsSummary?.pending || 0) },
                  { label: 'Paid Earnings', val: formatPrice(earningsSummary?.paid || 0) },
                ].map((c) => (
                  <div key={c.label} className="p-4 rounded-2xl bg-white border border-slate-200/80">
                    <p className="text-xs text-slate-500">{c.label}</p>
                    <p className="text-lg font-extrabold text-[#059669] mt-1">{c.val}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/80 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8FAFC] text-slate-500">
                    <tr>
                      <th className="p-3">Assignment / Order</th>
                      <th className="p-3">Rule</th>
                      <th className="p-3">Net Earning</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Reference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {earningsList.map((e) => (
                      <tr key={e.id}>
                        <td className="p-3 tabular-nums text-sky-700">{e.assignment_number} ({e.order_number})</td>
                        <td className="p-3 text-slate-700">Base {formatPrice(Number(e.base_payout))} · {e.commission_rate_applied}%</td>
                        <td className="p-3 font-bold text-[#059669]">{formatPrice(Number(e.net_earning))}</td>
                        <td className="p-3 font-bold">{e.status}</td>
                        <td className="p-3 tabular-nums text-slate-500">{e.payout_reference || '—'}</td>
                      </tr>
                    ))}
                    {earningsList.length === 0 && (
                      <tr><td colSpan={5} className="p-8 text-center text-slate-500">No earnings recorded yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. COD SUMMARY */}
          {activeTab === 'cod' && (
            <div className="space-y-5">
              <h2 className="text-lg font-extrabold text-slate-900">Cash on Delivery (COD) Reconciliation</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
                  <p className="text-xs text-slate-500">Total COD Collected</p>
                  <p className="text-lg font-extrabold text-slate-900 mt-1">{formatPrice(codSummary?.total_cod_collected || 0)}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
                  <p className="text-xs text-slate-500">Unsettled Cash Held</p>
                  <p className="text-lg font-extrabold text-amber-700 mt-1">{formatPrice(codSummary?.unsettled_cod || 0)}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
                  <p className="text-xs text-slate-500">Pending Admin Verification</p>
                  <p className="text-lg font-extrabold text-sky-700 mt-1">{formatPrice(codSummary?.pending_verification || 0)}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
                  <p className="text-xs text-slate-500">Verified & Settled</p>
                  <p className="text-lg font-extrabold text-[#059669] mt-1">{formatPrice(codSummary?.verified_settled || 0)}</p>
                </div>
              </div>

              {unsettledCod.length > 0 && (
                <div className="p-5 rounded-2xl bg-white border border-slate-200/80 space-y-3">
                  <h3 className="text-sm font-bold text-slate-900">Submit Collected COD Cash to Administration</h3>
                  <div className="space-y-2">
                    {unsettledCod.map((u) => (
                      <label key={u.id} className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs cursor-pointer">
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={selectedCodIds.includes(u.id)}
                            onChange={(e) =>
                              setSelectedCodIds((prev) => (e.target.checked ? [...prev, u.id] : prev.filter((x) => x !== u.id)))
                            }
                          />
                          <span className="tabular-nums text-sky-700">{u.assignment_number}</span>
                          <span className="text-slate-700">({u.order_number})</span>
                        </span>
                        <span className="font-extrabold text-[#059669]">{formatPrice(Number(u.cod_amount))}</span>
                      </label>
                    ))}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={codRemarks}
                      onChange={(e) => setCodRemarks(e.target.value)}
                      placeholder="Cash handover note / deposit slip ref..."
                      className="flex-1 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      disabled={selectedCodIds.length === 0}
                      onClick={async () => {
                        try {
                          const res = await deliveryService.submitRiderCODSettlement(selectedCodIds, codRemarks);
                          showToast(res.message, 'success');
                          setSelectedCodIds([]);
                          setCodRemarks('');
                          loadWorkspace();
                        } catch (err: any) {
                          showToast(err?.message || 'Submission failed', 'error');
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                    >
                      Submit COD Settlement ({selectedCodIds.length})
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-xs font-extrabold text-slate-500">COD Settlement History</h3>
                {codSettlements.map((s) => (
                  <div key={s.id} className="p-3.5 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-between text-xs">
                    <div>
                      <span className="tabular-nums font-bold text-sky-700">{s.settlement_reference}</span>
                      <p className="text-slate-500">
                        {new Date(s.submitted_at).toLocaleString()} · {Array.isArray(s.items) ? s.items.length : 0} delivery(s)
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-extrabold text-[#059669] block">{formatPrice(Number(s.total_cod_amount))}</span>
                      <span className="text-[10px] font-bold">{s.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900">Rider Notifications</h2>
                <button
                  type="button"
                  onClick={async () => {
                    await notificationService.markAllNotificationsRead();
                    showToast('Marked all read', 'info');
                    loadWorkspace();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  Mark All Read
                </button>
              </div>
              <div className="space-y-2.5">
                {notifications.map((n) => {
                  const isRead = Boolean((n as any).is_read ?? n.read);
                  return (
                  <div key={n.id} className="p-4 rounded-2xl bg-white border border-slate-200/80 flex items-start justify-between gap-3 text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{n.title}</p>
                      <p className="text-slate-500 mt-0.5">{n.message}</p>
                    </div>
                    {!isRead && (
                      <button
                        type="button"
                        onClick={async () => {
                          await notificationService.markNotificationRead(n.id);
                          loadWorkspace();
                        }}
                        className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 font-bold cursor-pointer"
                      >
                        Read
                      </button>
                    )}
                  </div>
                  );
                })}
                {notifications.length === 0 && <p className="text-sm text-slate-500 py-8 text-center">No notifications.</p>}
              </div>
            </div>
          )}

          {/* 8. PROFILE */}
          {activeTab === 'profile' && rider && (
            <div className="space-y-5 max-w-3xl">
              <h2 className="text-lg font-extrabold text-slate-900">My Rider Profile & KYC Documents</h2>
              <div className="p-5 rounded-2xl bg-white border border-slate-200/80 space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div><span className="text-slate-500">Rider ID:</span> <strong className="text-sky-700 tabular-nums">{rider.rider_code}</strong></div>
                  <div><span className="text-slate-500">Full Name:</span> <strong className="text-slate-900">{rider.full_name}</strong></div>
                  <div><span className="text-slate-500">Phone:</span> <strong className="text-slate-900">{rider.phone}</strong></div>
                  <div><span className="text-slate-500">Email:</span> <strong className="text-slate-900">{rider.email}</strong></div>
                  <div><span className="text-slate-500">Vehicle:</span> <strong className="text-slate-900">{rider.vehicle_type} ({rider.vehicle_number})</strong></div>
                  <div><span className="text-slate-500">License No:</span> <strong className="text-slate-900">{rider.license_number}</strong></div>
                </div>
                <label className="flex items-center gap-2 pt-2 text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rider.location_sharing_enabled}
                    onChange={async (e) => {
                      await deliveryService.updateRiderProfile({ location_sharing_enabled: e.target.checked });
                      showToast('Location sharing preference updated', 'info');
                      loadWorkspace();
                    }}
                  />
                  <span>Enable Real-Time GPS Location Sharing While Online</span>
                </label>
              </div>
              {rider.documents && rider.documents.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {rider.documents.map((doc) => (
                    <ProtectedDocCard
                      key={doc.id}
                      doc={doc}
                      onError={(m) => showToast(m, 'error')}
                      onSuccess={(m) => showToast(m, 'success')}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 9. SUPPORT */}
          {activeTab === 'support' && (
            <div className="max-w-xl bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">Contact Fleet Operations Support</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSendingSupport(true);
                  try {
                    await supportService.createSupportTicket({
                      category: 'DELIVERY',
                      subject: supportSubject,
                      message: supportMessage,
                    });
                    showToast('Support ticket sent to Fleet Operations', 'success');
                    setSupportSubject('');
                    setSupportMessage('');
                  } catch (err: any) {
                    showToast(err?.message || 'Unable to send support request', 'error');
                  } finally {
                    setSendingSupport(false);
                  }
                }}
                className="space-y-3 text-xs"
              >
                <input
                  required
                  value={supportSubject}
                  onChange={(e) => setSupportSubject(e.target.value)}
                  placeholder="Subject (e.g. Address correction, COD issue, Vehicle breakdown)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900"
                />
                <textarea
                  required
                  rows={4}
                  value={supportMessage}
                  onChange={(e) => setSupportMessage(e.target.value)}
                  placeholder="Describe the issue and order/assignment number..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900"
                />
                <button type="submit" disabled={sendingSupport} className="px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-emerald-500 text-white font-bold cursor-pointer">
                  {sendingSupport ? 'Submitting...' : 'Send Support Message'}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Reject Assignment Modal */}
      {rejectModalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40" onClick={() => setRejectModalId(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">Reject Delivery Assignment</h3>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Mandatory reason for rejecting this dispatch..."
              rows={3}
              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900"
            />
            <div className="flex justify-end gap-2 text-xs">
              <button type="button" onClick={() => setRejectModalId(null)} className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer">Cancel</button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={async () => {
                  if (!rejectReason.trim()) {
                    showToast('Please provide a rejection reason', 'error');
                    return;
                  }
                  setActionBusy(true);
                  try {
                    await deliveryService.rejectRiderAssignment(rejectModalId, rejectReason);
                    showToast('Assignment rejected', 'info');
                    setRejectModalId(null);
                    loadWorkspace();
                  } catch (err: any) {
                    showToast(err?.message || 'Rejection failed', 'error');
                  } finally {
                    setActionBusy(false);
                  }
                }}
                className="px-4 py-1.5 rounded-xl bg-rose-600 text-white font-bold cursor-pointer"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complete Delivery (OTP + Proof) Modal */}
      {completeModalAsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40" onClick={() => setCompleteModalAsg(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">Complete Delivery ({completeModalAsg.assignment_number})</h3>
            {completeModalAsg.otp_required && (
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-[#059669]">Customer Verification OTP *</label>
                  <button
                    type="button"
                    onClick={async () => {
                      await deliveryService.resendDeliveryOtp(completeModalAsg.id);
                      showToast('Fresh OTP sent to customer', 'info');
                    }}
                    className="text-sky-700 hover:underline font-bold cursor-pointer"
                  >
                    Resend OTP
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit OTP from customer"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900 tabular-nums text-base"
                />
              </div>
            )}
            <div className="space-y-2 text-xs">
              <label className="font-bold text-slate-700 block">Recipient Name</label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900"
              />
              <label className="font-bold text-slate-700 block">Delivery Notes</label>
              <input
                type="text"
                value={proofNotes}
                onChange={(e) => setProofNotes(e.target.value)}
                placeholder="Handed over safely at doorstep"
                className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900"
              />
              <label className="font-bold text-slate-700 block">Delivery Proof Photograph (Optional / Policy)</label>
              <input type="file" accept="image/*" onChange={(e) => setProofPhoto(e.target.files?.[0] || null)} className="text-slate-700" />
              {completeModalAsg.payment_method === 'COD' && Number(completeModalAsg.cod_amount) > 0 && (
                <label className="flex items-center gap-2 pt-1 text-[#059669] font-bold cursor-pointer">
                  <input type="checkbox" checked={codCollected} onChange={(e) => setCodCollected(e.target.checked)} />
                  <span>Confirmed COD Cash Collected: {formatPrice(Number(completeModalAsg.cod_amount))}</span>
                </label>
              )}
            </div>
            <div className="flex justify-end gap-2 text-xs pt-2">
              <button type="button" onClick={() => setCompleteModalAsg(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer">Cancel</button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={async () => {
                  setActionBusy(true);
                  try {
                    await deliveryService.completeRiderDelivery(completeModalAsg.id, {
                      otp_code: otpCode,
                      recipient_name: recipientName,
                      notes: proofNotes,
                      cod_collected: codCollected,
                      lat: deviceLat ?? undefined,
                      lng: deviceLng ?? undefined,
                      photoFile: proofPhoto,
                    });
                    showToast('Delivery verified & completed!', 'success');
                    setCompleteModalAsg(null);
                    loadWorkspace();
                  } catch (err: any) {
                    showToast(err?.message || 'Verification failed', 'error');
                  } finally {
                    setActionBusy(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-emerald-500 text-white font-bold cursor-pointer"
              >
                {actionBusy ? 'Verifying...' : 'Confirm Delivered'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Failed Delivery Modal */}
      {failedModalAsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40" onClick={() => setFailedModalAsg(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 text-xs">
            <h3 className="text-base font-extrabold text-slate-900">Report Failed Delivery ({failedModalAsg.assignment_number})</h3>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Failure Reason *</label>
              <select value={failReason} onChange={(e) => setFailReason(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900">
                {FAILURE_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Details / Remarks</label>
              <textarea
                rows={3}
                value={failExplanation}
                onChange={(e) => setFailExplanation(e.target.value)}
                placeholder="Explain attempted contact or access issue..."
                className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900"
              />
            </div>
            <label className="flex items-center gap-2 text-amber-700 cursor-pointer">
              <input type="checkbox" checked={returnToVendor} onChange={(e) => setReturnToVendor(e.target.checked)} />
              <span>Mark Return to Vendor instead of holding for Retry</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setFailedModalAsg(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer">Cancel</button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={async () => {
                  setActionBusy(true);
                  try {
                    await deliveryService.reportRiderFailedDelivery(failedModalAsg.id, {
                      failure_reason: failReason,
                      explanation: failExplanation,
                      return_to_vendor: returnToVendor,
                      lat: deviceLat ?? undefined,
                      lng: deviceLng ?? undefined,
                    });
                    showToast('Failed delivery recorded and operations alerted', 'info');
                    setFailedModalAsg(null);
                    loadWorkspace();
                  } catch (err: any) {
                    showToast(err?.message || 'Failed reporting attempt', 'error');
                  } finally {
                    setActionBusy(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
