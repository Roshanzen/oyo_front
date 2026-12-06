import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Download,
  RefreshCw,
  Save,
  Settings,
  Wallet,
  XCircle,
} from 'lucide-react';
import { deliveryService, notificationService } from '../../../services';
import {
  CODSettlementRecord,
  DeliverySettingsData,
  FleetAssignment,
  NotificationItem,
  RiderEarningRecord,
} from '../../../types';

export function FleetFinanceSection({
  mode,
  earnings,
  settlements,
  onRefresh,
  showToast,
  formatPrice,
}: {
  mode: 'earnings' | 'cod' | 'settlements';
  earnings: RiderEarningRecord[];
  settlements: CODSettlementRecord[];
  onRefresh: () => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  formatPrice: (n: number) => string;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refDraft, setRefDraft] = useState<Record<string, string>>({});

  if (mode === 'earnings') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Rider Earnings & Commission Payouts</h2>
            <p className="text-xs text-slate-500">Calculated strictly from DeliverySettings commission rules. Separated from COD cash collections.</p>
          </div>
          <button type="button" onClick={onRefresh} className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] text-slate-500">
              <tr>
                <th className="p-3">Rider</th>
                <th className="p-3">Assignment / Order</th>
                <th className="p-3">Base / Rule</th>
                <th className="p-3">Net Earning</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {earnings.map((e) => (
                <tr key={e.id} className="hover:bg-slate-100">
                  <td className="p-3">
                    <span className="font-bold text-slate-900 block">{e.rider_name}</span>
                    <span className="text-slate-500 tabular-nums">{e.rider_code}</span>
                  </td>
                  <td className="p-3">
                    <span className="text-sky-700 tabular-nums block">{e.assignment_number}</span>
                    <span className="text-slate-500">{e.order_number}</span>
                  </td>
                  <td className="p-3 text-slate-700">
                    Base {formatPrice(Number(e.base_payout))} · {e.commission_rate_applied}%
                  </td>
                  <td className="p-3 font-extrabold text-[#059669]">{formatPrice(Number(e.net_earning))}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded font-bold ${e.status === 'PAID' ? 'bg-emerald-50 text-[#059669]' : 'bg-amber-50 text-amber-700'}`}>
                      {e.status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    {e.status !== 'PAID' ? (
                      <div className="inline-flex items-center gap-1.5">
                        <input
                          type="text"
                          value={refDraft[e.id] || ''}
                          onChange={(ev) => setRefDraft((p) => ({ ...p, [e.id]: ev.target.value }))}
                          placeholder="Payout Ref"
                          className="w-28 px-2 py-1 rounded-lg bg-[#F8FAFC] border border-slate-200 text-slate-900"
                        />
                        <button
                          type="button"
                          disabled={busyId === e.id}
                          onClick={async () => {
                            setBusyId(e.id);
                            try {
                              await deliveryService.markEarningPaid(e.id, refDraft[e.id] || '');
                              showToast('Rider earning marked PAID', 'success');
                              onRefresh();
                            } catch (err: any) {
                              showToast(err?.message || 'Failed paying earning', 'error');
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                        >
                          Pay
                        </button>
                      </div>
                    ) : (
                      <span className="text-slate-500 tabular-nums">{e.payout_reference}</span>
                    )}
                  </td>
                </tr>
              ))}
              {earnings.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">No rider earnings recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            {mode === 'cod' ? 'COD Cash Collections & Reconciliation' : 'COD Cash Settlements'}
          </h2>
          <p className="text-xs text-slate-500">Verify rider Cash-on-Delivery cash remittances into platform accounts. Prevent duplicate settlements.</p>
        </div>
        <button type="button" onClick={onRefresh} className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer flex items-center gap-1.5">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      <div className="space-y-3">
        {settlements.map((s) => (
          <div key={s.id} className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="tabular-nums font-bold text-sky-700">{s.settlement_reference}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    s.status === 'VERIFIED' ? 'bg-emerald-50 text-[#059669]' : s.status === 'REJECTED' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-700'
                  }`}>
                    {s.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Rider: <strong className="text-slate-900">{s.rider_name}</strong> ({s.rider_code}) · Submitted {new Date(s.submitted_at).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold text-[#059669]">{formatPrice(Number(s.total_cod_amount))}</span>
                {s.status === 'PENDING' && (
                  <>
                    <button
                      type="button"
                      disabled={busyId === s.id}
                      onClick={async () => {
                        setBusyId(s.id);
                        try {
                          await deliveryService.verifyCODSettlement(s.id, true, 'Verified by Fleet Finance');
                          showToast(`Settlement ${s.settlement_reference} verified`, 'success');
                          onRefresh();
                        } catch (err: any) {
                          showToast(err?.message || 'Verification failed', 'error');
                        } finally {
                          setBusyId(null);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verify Cash
                    </button>
                    <button
                      type="button"
                      disabled={busyId === s.id}
                      onClick={async () => {
                        setBusyId(s.id);
                        try {
                          await deliveryService.verifyCODSettlement(s.id, false, 'Cash discrepancy — please resubmit');
                          showToast(`Settlement ${s.settlement_reference} rejected`, 'info');
                          onRefresh();
                        } catch (err: any) {
                          showToast(err?.message || 'Rejection failed', 'error');
                        } finally {
                          setBusyId(null);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {s.items.map((it) => (
                <span key={it.id} className="text-[11px] tabular-nums px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-slate-200/80 text-slate-700">
                  {it.assignment_number} ({it.order_number}): {formatPrice(Number(it.amount))}
                </span>
              ))}
            </div>
          </div>
        ))}
        {settlements.length === 0 && (
          <div className="p-10 rounded-2xl bg-white border border-slate-200/80 text-center text-slate-500 text-sm">
            No COD settlement submissions yet.
          </div>
        )}
      </div>
    </div>
  );
}

export function FleetReportsSection({
  reports,
  riders,
  filters,
  setFilters,
  onRefresh,
  showToast,
  formatPrice,
}: {
  reports: {
    summary: Record<string, number>;
    rider_performance: Array<any>;
    recent_deliveries: FleetAssignment[];
  } | null;
  riders: Array<{ id: string; full_name: string; rider_code: string }>;
  filters: { from: string; to: string; rider_id: string; status: string };
  setFilters: React.Dispatch<React.SetStateAction<{ from: string; to: string; rider_id: string; status: string }>>;
  onRefresh: () => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  formatPrice: (n: number) => string;
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Delivery Analytics & Rider Performance</h2>
          <p className="text-xs text-slate-500">Live operational reporting generated strictly from database records.</p>
        </div>
        <button
          type="button"
          onClick={async () => {
            try {
              await deliveryService.downloadReportsCsv(filters);
              showToast('CSV report exported', 'success');
            } catch (err: any) {
              showToast(err?.message || 'CSV export failed', 'error');
            }
          }}
          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 grid grid-cols-1 sm:grid-cols-5 gap-3">
        <input
          type="date"
          value={filters.from}
          onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))}
          className="px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900"
        />
        <input
          type="date"
          value={filters.to}
          onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))}
          className="px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900"
        />
        <select
          value={filters.rider_id}
          onChange={(e) => setFilters((f) => ({ ...f, rider_id: e.target.value }))}
          className="px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900"
        >
          <option value="">All Riders</option>
          {riders.map((r) => (
            <option key={r.id} value={r.id}>{r.full_name} ({r.rider_code})</option>
          ))}
        </select>
        <select
          value={filters.status}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
          className="px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900"
        >
          <option value="ALL">All Statuses</option>
          <option value="DELIVERED">Delivered</option>
          <option value="OUT_FOR_DELIVERY">Out For Delivery</option>
          <option value="DELIVERY_FAILED">Failed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <button
          type="button"
          onClick={onRefresh}
          className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
        >
          Apply Filters
        </button>
      </div>

      {reports && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
              <p className="text-xs text-slate-500">Total / Completed</p>
              <p className="text-xl font-extrabold text-slate-900 mt-1">
                {reports.summary.total_deliveries} / <span className="text-[#059669]">{reports.summary.completed_deliveries}</span>
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
              <p className="text-xs text-slate-500">Failed / Cancelled / Delayed</p>
              <p className="text-xl font-extrabold text-rose-600 mt-1">
                {reports.summary.failed_deliveries} / {reports.summary.cancelled_deliveries} / {reports.summary.delayed_deliveries}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
              <p className="text-xs text-slate-500">Avg Delivery Duration</p>
              <p className="text-xl font-extrabold text-sky-700 mt-1">{reports.summary.avg_delivery_minutes} mins</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80">
              <p className="text-xs text-slate-500">COD Collected / Rider Earnings</p>
              <p className="text-base font-extrabold text-[#059669] mt-1">
                {formatPrice(reports.summary.cod_collected_total || 0)} · {formatPrice(reports.summary.rider_earnings_total || 0)}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] text-slate-500">
                <tr>
                  <th className="p-3">Rider</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Assigned</th>
                  <th className="p-3">Completed</th>
                  <th className="p-3">Failed</th>
                  <th className="p-3">Success Rate</th>
                  <th className="p-3">COD Collected</th>
                  <th className="p-3">Earnings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.rider_performance.map((rp) => (
                  <tr key={rp.id} className="hover:bg-slate-100">
                    <td className="p-3">
                      <span className="font-bold text-slate-900 block">{rp.full_name}</span>
                      <span className="tabular-nums text-slate-500">{rp.rider_code}</span>
                    </td>
                    <td className="p-3">{rp.is_online ? rp.availability_status : 'OFFLINE'}</td>
                    <td className="p-3">{rp.total_assignments}</td>
                    <td className="p-3 text-[#059669] font-bold">{rp.completed_deliveries}</td>
                    <td className="p-3 text-rose-600">{rp.failed_deliveries}</td>
                    <td className="p-3">{rp.success_rate}%</td>
                    <td className="p-3">{formatPrice(rp.cod_collected)}</td>
                    <td className="p-3 text-[#059669] font-bold">{formatPrice(rp.earnings_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export function FleetSettingsSection({
  settingsData,
  setSettingsData,
  onSave,
  saving,
}: {
  settingsData: DeliverySettingsData | null;
  setSettingsData: React.Dispatch<React.SetStateAction<DeliverySettingsData | null>>;
  onSave: () => Promise<void>;
  saving: boolean;
}) {
  if (!settingsData) return <p className="text-sm text-slate-500 py-8 text-center">Loading delivery settings...</p>;
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5 max-w-3xl">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Settings className="w-5 h-5 text-sky-700" />
            <span>Delivery Commission, Telemetry & Verification Policy</span>
          </h2>
          <p className="text-xs text-slate-500">All rider payouts, OTP rules, and stale GPS thresholds use these configurable database rules.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="text-slate-500 font-bold block mb-1">Default Rider Base Payout (NPR)</label>
          <input
            type="number"
            value={settingsData.default_rider_base_fee}
            onChange={(e) => setSettingsData((s) => (s ? { ...s, default_rider_base_fee: e.target.value } : s))}
            className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900"
          />
        </div>
        <div>
          <label className="text-slate-500 font-bold block mb-1">Rider Delivery Fee Commission (%)</label>
          <input
            type="number"
            value={settingsData.rider_commission_percentage}
            onChange={(e) => setSettingsData((s) => (s ? { ...s, rider_commission_percentage: e.target.value } : s))}
            className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900"
          />
        </div>
        <div>
          <label className="text-slate-500 font-bold block mb-1">Max Active Assignments Per Rider</label>
          <input
            type="number"
            value={settingsData.max_active_assignments_per_rider}
            onChange={(e) => setSettingsData((s) => (s ? { ...s, max_active_assignments_per_rider: Number(e.target.value) } : s))}
            className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900"
          />
        </div>
        <div>
          <label className="text-slate-500 font-bold block mb-1">GPS Update Interval (Seconds)</label>
          <input
            type="number"
            value={settingsData.gps_update_interval_seconds}
            onChange={(e) => setSettingsData((s) => (s ? { ...s, gps_update_interval_seconds: Number(e.target.value) } : s))}
            className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900"
          />
        </div>
        <div>
          <label className="text-slate-500 font-bold block mb-1">Stale GPS Threshold (Seconds)</label>
          <input
            type="number"
            value={settingsData.gps_stale_threshold_seconds}
            onChange={(e) => setSettingsData((s) => (s ? { ...s, gps_stale_threshold_seconds: Number(e.target.value) } : s))}
            className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900"
          />
        </div>
        <div>
          <label className="text-slate-500 font-bold block mb-1">Delay Alert Threshold (Minutes)</label>
          <input
            type="number"
            value={settingsData.delivery_delay_threshold_minutes}
            onChange={(e) => setSettingsData((s) => (s ? { ...s, delivery_delay_threshold_minutes: Number(e.target.value) } : s))}
            className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900"
          />
        </div>
      </div>

      <div className="space-y-2.5 text-xs pt-2">
        <label className="flex items-center gap-2.5 text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={settingsData.require_otp_for_delivery}
            onChange={(e) => setSettingsData((s) => (s ? { ...s, require_otp_for_delivery: e.target.checked } : s))}
          />
          <span>Require Customer OTP Verification to Complete Delivery</span>
        </label>
        <label className="flex items-center gap-2.5 text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={settingsData.require_photo_proof}
            onChange={(e) => setSettingsData((s) => (s ? { ...s, require_photo_proof: e.target.checked } : s))}
          />
          <span>Require Proof Photograph to Complete Delivery</span>
        </label>
        <label className="flex items-center gap-2.5 text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={settingsData.auto_assign_enabled}
            onChange={(e) => setSettingsData((s) => (s ? { ...s, auto_assign_enabled: e.target.checked } : s))}
          />
          <span>Enable Distance-Ranked Automatic Rider Assignment</span>
        </label>
      </div>

      <button
        type="button"
        disabled={saving}
        onClick={onSave}
        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'Saving...' : 'Save Settings'}</span>
      </button>
    </div>
  );
}

export function FleetNotificationsSection({
  notifications,
  onRefresh,
  showToast,
}: {
  notifications: NotificationItem[];
  onRefresh: () => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Bell className="w-5 h-5 text-sky-700" />
          <span>Operations Notification Center</span>
        </h2>
        <button
          type="button"
          onClick={async () => {
            await notificationService.markAllNotificationsRead();
            showToast('All notifications marked read', 'info');
            onRefresh();
          }}
          className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
        >
          Mark All Read
        </button>
      </div>
      <div className="space-y-2.5">
        {notifications.map((n) => {
          const isRead = Boolean((n as any).is_read ?? n.read);
          return (
          <div
            key={n.id}
            className={`p-4 rounded-2xl border flex items-start justify-between gap-3 ${
              isRead ? 'bg-white border-slate-200/80 text-slate-500' : 'bg-white border-sky-200 text-slate-900'
            }`}
          >
            <div>
              <p className="text-sm font-bold">{n.title}</p>
              <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
              <span className="text-[11px] text-slate-500 block mt-1">{new Date(n.created_at).toLocaleString()}</span>
            </div>
            {!isRead && (
              <button
                type="button"
                onClick={async () => {
                  await notificationService.markNotificationRead(n.id);
                  onRefresh();
                }}
                className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 border border-sky-200 text-[11px] font-bold cursor-pointer shrink-0"
              >
                Mark Read
              </button>
            )}
          </div>
          );
        })}
        {notifications.length === 0 && (
          <div className="p-10 rounded-2xl bg-white border border-slate-200/80 text-center text-slate-500 text-sm">
            No notifications yet.
          </div>
        )}
      </div>
    </div>
  );
}
