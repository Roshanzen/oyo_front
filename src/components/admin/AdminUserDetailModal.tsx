import React, { useEffect, useState } from 'react';
import { Loader2, Mail, MapPin, Phone, ShoppingBag, UserCheck, X } from 'lucide-react';
import { adminService } from '../../services/adminService';

interface AdminUserDetailModalProps {
  userId: string | number | null;
  onClose: () => void;
  formatPrice: (n: number) => string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function AdminUserDetailModal({
  userId,
  onClose,
  formatPrice,
  showToast,
}: AdminUserDetailModalProps) {
  const [data, setData] = useState<{ user: any; orders: any[]; addresses: any[]; tickets: any[] } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    adminService
      .getAdminUserDetail(userId)
      .then((res) => setData(res))
      .catch((err) => showToast(err?.message || 'Failed to load user details', 'error'))
      .finally(() => setLoading(false));
  }, [userId, showToast]);

  if (!userId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto font-sans antialiased">
      <div className="bg-white rounded-2xl w-full max-w-2xl border border-slate-200 shadow-2xl overflow-hidden my-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-[#F8FAFC]">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-[#059669]" />
            <h3 className="text-sm font-extrabold text-slate-900">User &amp; Customer Profile Dossier</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[75vh] overflow-y-auto space-y-4 text-xs">
          {loading || !data ? (
            <div className="py-10 flex items-center justify-center gap-2 text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#059669]" />
              <span>Loading user details...</span>
            </div>
          ) : (
            <>
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-base font-bold text-slate-900">{data.user.full_name}</h4>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[11px] font-bold">
                    {data.user.role} · {data.user.is_active ? 'Active' : 'Suspended'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-4 text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-slate-400" /> {data.user.email}
                  </span>
                  {data.user.phone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-[#059669]" /> {data.user.phone}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h5 className="font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-[#059669]" />
                  <span>Order History ({data.orders.length})</span>
                </h5>
                {data.orders.length === 0 ? (
                  <p className="text-slate-500 p-3 rounded-xl bg-[#F8FAFC] border border-slate-200">No orders placed yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {data.orders.map((o) => (
                      <div key={o.id} className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between">
                        <span className="font-mono font-bold text-slate-900">{o.order_number}</span>
                        <span className="text-slate-600">{o.status} ({o.payment_status})</span>
                        <span className="font-bold font-mono tabular-nums text-[#059669]">{formatPrice(o.grand_total)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {data.addresses.length > 0 && (
                <div>
                  <h5 className="font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#059669]" />
                    <span>Saved Addresses</span>
                  </h5>
                  <div className="space-y-1.5">
                    {data.addresses.map((a) => (
                      <div key={a.id} className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-600">
                        <strong className="text-slate-900">{a.title || 'Address'}:</strong> {[a.street, a.area, a.city].filter(Boolean).join(', ')}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
