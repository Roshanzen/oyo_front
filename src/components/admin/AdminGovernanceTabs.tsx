import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bike, Eye, MapPin } from 'lucide-react';
import { adminService } from '../../services';
import AdminUserDetailModal from './AdminUserDetailModal';
import {
  AdminAuditLogItem,
  AdminRiderItem,
  AdminTicketItem,
  AdminUserItem,
  AdminZoneItem,
} from '../../types';

interface AdminFleetTabProps {
  zones: AdminZoneItem[];
  riders: AdminRiderItem[];
  usersList: AdminUserItem[];
  zoneName: string;
  zoneSlug: string;
  setZoneName: (v: string) => void;
  setZoneSlug: (v: string) => void;
  onRefresh: () => Promise<void>;
  formatPrice?: (n: number) => string;
  showToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const inputCls =
  'w-full h-10 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] transition-colors';

export function AdminFleetTab({
  zones,
  riders,
  usersList,
  zoneName,
  zoneSlug,
  setZoneName,
  setZoneSlug,
  onRefresh,
  formatPrice = (n) => `Rs. ${n}`,
  showToast = () => {},
}: AdminFleetTabProps) {
  const [inspectUserId, setInspectUserId] = useState<string | number | null>(null);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans antialiased">
      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200 text-[#059669] flex items-center justify-center">
            <MapPin className="w-3.5 h-3.5" />
          </span>
          <span>Delivery Zones</span>
        </h3>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await adminService.createAdminZone({ name: zoneName, slug: zoneSlug });
            setZoneName('');
            setZoneSlug('');
            onRefresh();
          }}
          className="flex gap-2"
        >
          <input
            required
            value={zoneName}
            onChange={(e) => setZoneName(e.target.value)}
            placeholder="Zone Name"
            className="flex-1 h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
          />
          <input
            required
            value={zoneSlug}
            onChange={(e) => setZoneSlug(e.target.value)}
            placeholder="slug"
            className="w-28 h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
          />
          <button
            type="submit"
            className="h-9 px-3.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            Add
          </button>
        </form>
        <div className="space-y-2">
          {zones.map((z) => (
            <div key={z.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-900">
                {z.name} ({z.city})
              </span>
              <span className="text-slate-500 font-medium tabular-nums">
                Fee Rs. {z.baseDeliveryFee} · ETA {z.estimatedMins}m
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center">
              <Bike className="w-3.5 h-3.5" />
            </span>
            <span>Fleet Riders &amp; Users</span>
          </h3>
          <Link
            to="/admin/fleet"
            className="px-3 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-2xs transition-colors"
          >
            Open Full Fleet Console →
          </Link>
        </div>
        <div className="space-y-2">
          {riders.map((r) => (
            <div key={r.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-slate-900 block">{r.fullName}</span>
                <span className="text-slate-500 block mt-0.5 tabular-nums">
                  {r.vehicleNumber} · {r.availabilityStatus}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold uppercase tracking-wide">
                {r.verificationStatus}
              </span>
            </div>
          ))}
        </div>
        <div className="pt-3 border-t border-slate-100 space-y-1.5 max-h-56 overflow-y-auto">
          {usersList.map((u) => (
            <div key={u.id} className="flex items-center justify-between text-xs text-slate-600 py-1 gap-2">
              <span className="truncate font-medium">
                {u.email} ({u.role})
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setInspectUserId(u.id)}
                  className="px-2 py-0.5 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3 h-3 text-[#059669]" />
                  <span>View</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await adminService.updateAdminUser(u.id, { is_active: !u.is_active });
                    onRefresh();
                  }}
                  className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold cursor-pointer ${
                    u.is_active
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-rose-50 border-rose-200 text-rose-600'
                  }`}
                >
                  {u.is_active ? 'Active' : 'Disabled'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <AdminUserDetailModal
        userId={inspectUserId}
        onClose={() => setInspectUserId(null)}
        formatPrice={formatPrice}
        showToast={showToast}
      />
    </div>
  );
}

interface AdminSettingsTabProps {
  deliveryFeesCfg: {
    baseDeliveryFee: number;
    freeDeliveryThreshold: number;
    handlingFee: number;
    defaultEtaMins: number;
  };
  commissionCfg: {
    defaultCommissionRate: number;
    newSellerZeroCommissionDays: number;
  };
  supportCfg: {
    brandName: string;
    tagline: string;
    email: string;
    phone: string;
    address: string;
    hours: string;
  };
  savingSettingKey: string | null;
  setDeliveryFeesCfg: React.Dispatch<
    React.SetStateAction<{
      baseDeliveryFee: number;
      freeDeliveryThreshold: number;
      handlingFee: number;
      defaultEtaMins: number;
    }>
  >;
  setCommissionCfg: React.Dispatch<
    React.SetStateAction<{
      defaultCommissionRate: number;
      newSellerZeroCommissionDays: number;
    }>
  >;
  setSupportCfg: React.Dispatch<
    React.SetStateAction<{
      brandName: string;
      tagline: string;
      email: string;
      phone: string;
      address: string;
      hours: string;
    }>
  >;
  onSaveSetting: (key: string, value: Record<string, unknown>, description: string, label: string) => Promise<void>;
}

export function AdminSettingsTab({
  deliveryFeesCfg,
  commissionCfg,
  supportCfg,
  savingSettingKey,
  setDeliveryFeesCfg,
  setCommissionCfg,
  setSupportCfg,
  onSaveSetting,
}: AdminSettingsTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans antialiased">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSaveSetting('delivery_fees', deliveryFeesCfg, 'Default delivery & handling fees', 'Delivery fees updated');
        }}
        className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3"
      >
        <h3 className="text-sm font-bold text-slate-900">Delivery &amp; Handling Fees</h3>
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Base Delivery Fee (NPR)</label>
          <input
            type="number"
            value={deliveryFeesCfg.baseDeliveryFee}
            onChange={(e) => setDeliveryFeesCfg((p) => ({ ...p, baseDeliveryFee: Number(e.target.value) }))}
            className={inputCls}
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Free Delivery Threshold (NPR)</label>
          <input
            type="number"
            value={deliveryFeesCfg.freeDeliveryThreshold}
            onChange={(e) => setDeliveryFeesCfg((p) => ({ ...p, freeDeliveryThreshold: Number(e.target.value) }))}
            className={inputCls}
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Handling Fee (NPR)</label>
          <input
            type="number"
            value={deliveryFeesCfg.handlingFee}
            onChange={(e) => setDeliveryFeesCfg((p) => ({ ...p, handlingFee: Number(e.target.value) }))}
            className={inputCls}
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Default ETA (Mins)</label>
          <input
            type="number"
            value={deliveryFeesCfg.defaultEtaMins}
            onChange={(e) => setDeliveryFeesCfg((p) => ({ ...p, defaultEtaMins: Number(e.target.value) }))}
            className={inputCls}
          />
        </div>
        <button
          type="submit"
          disabled={savingSettingKey === 'delivery_fees'}
          className="h-9 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
        >
          {savingSettingKey === 'delivery_fees' ? 'Saving...' : 'Save Delivery Fees'}
        </button>
      </form>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSaveSetting('commission_policy', commissionCfg, 'Default marketplace commission rules', 'Commission policy updated');
        }}
        className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3"
      >
        <h3 className="text-sm font-bold text-slate-900">Commission Policy</h3>
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Default Commission Rate (%)</label>
          <input
            type="number"
            value={commissionCfg.defaultCommissionRate}
            onChange={(e) => setCommissionCfg((p) => ({ ...p, defaultCommissionRate: Number(e.target.value) }))}
            className={inputCls}
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-1">Zero-Commission Onboarding Days</label>
          <input
            type="number"
            value={commissionCfg.newSellerZeroCommissionDays}
            onChange={(e) => setCommissionCfg((p) => ({ ...p, newSellerZeroCommissionDays: Number(e.target.value) }))}
            className={inputCls}
          />
        </div>
        <button
          type="submit"
          disabled={savingSettingKey === 'commission_policy'}
          className="h-9 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
        >
          {savingSettingKey === 'commission_policy' ? 'Saving...' : 'Save Commission Policy'}
        </button>
      </form>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSaveSetting('store_support', supportCfg, 'Storefront branding and support contact info', 'Store support & branding updated');
        }}
        className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3"
      >
        <h3 className="text-sm font-bold text-slate-900">Brand &amp; Customer Support Info</h3>
        <input
          value={supportCfg.brandName}
          onChange={(e) => setSupportCfg((p) => ({ ...p, brandName: e.target.value }))}
          placeholder="Brand Name"
          className={inputCls}
        />
        <input
          value={supportCfg.tagline}
          onChange={(e) => setSupportCfg((p) => ({ ...p, tagline: e.target.value }))}
          placeholder="Tagline"
          className={inputCls}
        />
        <input
          value={supportCfg.email}
          onChange={(e) => setSupportCfg((p) => ({ ...p, email: e.target.value }))}
          placeholder="Support Email"
          className={inputCls}
        />
        <input
          value={supportCfg.phone}
          onChange={(e) => setSupportCfg((p) => ({ ...p, phone: e.target.value }))}
          placeholder="Support Phone"
          className={inputCls}
        />
        <input
          value={supportCfg.address}
          onChange={(e) => setSupportCfg((p) => ({ ...p, address: e.target.value }))}
          placeholder="Office Address"
          className={inputCls}
        />
        <input
          value={supportCfg.hours}
          onChange={(e) => setSupportCfg((p) => ({ ...p, hours: e.target.value }))}
          placeholder="Support Hours"
          className={inputCls}
        />
        <button
          type="submit"
          disabled={savingSettingKey === 'store_support'}
          className="h-9 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
        >
          {savingSettingKey === 'store_support' ? 'Saving...' : 'Save Support Settings'}
        </button>
      </form>
    </div>
  );
}

interface AdminTicketsTabProps {
  tickets: AdminTicketItem[];
  ticketReplyDraft: Record<number, string>;
  onChangeReplyDraft: (ticketId: number, val: string) => void;
  onReply: (ticketId: number) => void;
  onRefresh: () => Promise<void>;
}

export function AdminTicketsTab({
  tickets,
  ticketReplyDraft,
  onChangeReplyDraft,
  onReply,
  onRefresh,
}: AdminTicketsTabProps) {
  return (
    <div className="space-y-4 font-sans antialiased">
      {tickets.length === 0 ? (
        <div className="p-10 text-center text-sm font-medium text-slate-500 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          No support tickets found.
        </div>
      ) : (
        tickets.map((tkt) => (
          <div key={tkt.id} className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-[#059669] tabular-nums">
                  {tkt.ticketNumber} · {tkt.customer_name}
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-0.5">{tkt.subject}</h3>
              </div>
              <select
                value={tkt.status}
                onChange={async (e) => {
                  await adminService.updateAdminTicket(tkt.id, e.target.value);
                  onRefresh();
                }}
                className="h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div className="space-y-1.5">
              {tkt.messages?.map((m) => (
                <div key={m.id} className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70 text-xs text-slate-700">
                  <strong className="text-[#059669] uppercase mr-1">{m.senderRole}:</strong> {m.message}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={ticketReplyDraft[tkt.id] || ''}
                onChange={(e) => onChangeReplyDraft(tkt.id, e.target.value)}
                placeholder="Write admin reply..."
                className="flex-1 h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
              />
              <button
                type="button"
                onClick={() => onReply(tkt.id)}
                className="h-9 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
              >
                Reply
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

interface AdminAuditTabProps {
  auditLogs: AdminAuditLogItem[];
}

export function AdminAuditTab({ auditLogs }: AdminAuditTabProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 overflow-x-auto font-sans antialiased">
      {auditLogs.length === 0 ? (
        <p className="text-center py-10 text-sm font-medium text-slate-500">No audit log records found.</p>
      ) : (
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-600 font-semibold">
              <th className="py-3 px-3">Action</th>
              <th className="py-3 px-3">Role</th>
              <th className="py-3 px-3">Entity</th>
              <th className="py-3 px-3">Details</th>
              <th className="py-3 px-3">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {auditLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-2.5 px-3 font-semibold text-[#059669]">{log.action}</td>
                <td className="py-2.5 px-3 text-slate-700 font-medium">{log.actorRole}</td>
                <td className="py-2.5 px-3 text-slate-500 tabular-nums">
                  {log.entityType} #{log.entityId}
                </td>
                <td className="py-2.5 px-3 font-mono text-slate-500 max-w-xs truncate">{JSON.stringify(log.details)}</td>
                <td className="py-2.5 px-3 text-slate-500 tabular-nums">
                  {log.createdAt ? new Date(log.createdAt).toLocaleString() : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
