import React, { useEffect, useState } from 'react';
import { ExternalLink, FileCheck2, Loader2, Store, X } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { resolveMediaUrl } from '../../utils';

interface AdminVendorDetailModalProps {
  vendorId: string | null;
  onClose: () => void;
  formatPrice: (n: number) => string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function AdminVendorDetailModal({
  vendorId,
  onClose,
  formatPrice,
  showToast,
}: AdminVendorDetailModalProps) {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [savingSub, setSavingSub] = useState(false);

  useEffect(() => {
    if (!vendorId) return;
    setLoading(true);
    adminService
      .getAdminSellerSummary(vendorId)
      .then((res) => {
        setSummary(res);
        setSelectedPlanId(res?.subscription?.plan_id || res?.available_plans?.[0]?.id || '');
      })
      .catch((err) => showToast(err?.message || 'Failed to load vendor summary', 'error'))
      .finally(() => setLoading(false));
  }, [vendorId, showToast]);

  if (!vendorId) return null;

  const handleAssignPlan = async () => {
    if (!selectedPlanId) return;
    setSavingSub(true);
    try {
      const res = await adminService.updateAdminSellerSubscription(vendorId, { plan_id: selectedPlanId });
      setSummary(res);
      showToast('Vendor subscription plan updated', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Subscription update failed', 'error');
    } finally {
      setSavingSub(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto font-sans antialiased">
      <div className="bg-white rounded-2xl w-full max-w-3xl border border-slate-200 shadow-2xl overflow-hidden my-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-[#F8FAFC]">
          <div className="flex items-center gap-2">
            <Store className="w-5 h-5 text-[#059669]" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Vendor Governance &amp; Profitability {summary?.vendor?.business_name ? `· ${summary.vendor.business_name}` : ''}
              </h3>
              <p className="text-xs text-slate-500">KYC verification documents, subscription plan, sales &amp; profit metrics</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[78vh] overflow-y-auto space-y-5 text-xs">
          {loading || !summary ? (
            <div className="py-10 flex items-center justify-center gap-2 text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#059669]" />
              <span>Loading vendor dossier...</span>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Gross Sales', val: formatPrice(summary.profitability?.gross_sales ?? 0) },
                  { label: 'Platform Commission', val: formatPrice(summary.profitability?.platform_commission ?? 0) },
                  { label: 'Vendor Net Payout', val: formatPrice(summary.profitability?.vendor_net_payout ?? 0) },
                  { label: 'Est. Vendor Profit', val: formatPrice(summary.profitability?.estimated_vendor_profit ?? 0) },
                ].map((c) => (
                  <div key={c.label} className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                    <span className="text-[11px] text-slate-500 block">{c.label}</span>
                    <strong className="text-sm font-extrabold font-mono tabular-nums text-slate-900 mt-0.5 block">
                      {c.val}
                    </strong>
                  </div>
                ))}
              </div>

              {/* Subscription Plan */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-slate-900">Vendor Subscription Plan</h4>
                    <p className="text-slate-500">
                      Current:{' '}
                      <strong className="text-[#059669]">
                        {summary.subscription ? `${summary.subscription.plan_name} (${summary.subscription.status})` : 'Free / Unassigned'}
                      </strong>
                    </p>
                  </div>
                  {(summary.available_plans?.length ?? 0) > 0 && (
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedPlanId}
                        onChange={(e) => setSelectedPlanId(e.target.value)}
                        className="h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800"
                      >
                        {summary.available_plans.map((p: any) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({formatPrice(p.price_monthly)}/mo)
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={savingSub}
                        onClick={handleAssignPlan}
                        className="h-9 px-3.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold cursor-pointer disabled:opacity-50"
                      >
                        {savingSub ? 'Saving...' : 'Assign Plan'}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* KYC Documents */}
              <div>
                <h4 className="font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                  <FileCheck2 className="w-4 h-4 text-[#059669]" />
                  <span>Submitted Verification Documents ({summary.documents?.length ?? 0})</span>
                </h4>
                {(summary.documents?.length ?? 0) === 0 ? (
                  <p className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-500">
                    No KYC documents uploaded on this merchant profile yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {summary.documents.map((doc: any) => (
                      <div key={doc.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between gap-3">
                        <div>
                          <span className="font-bold text-slate-900">{doc.document_type}</span>
                          {doc.document_number && <span className="text-slate-500 ml-2 font-mono">#{doc.document_number}</span>}
                        </div>
                        {doc.file_url && (
                          <a
                            href={resolveMediaUrl(doc.file_url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#059669] font-bold hover:underline"
                          >
                            <span>View Document</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
