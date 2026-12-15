import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Percent, PlusCircle, RefreshCw, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { AdminCommissionRuleItem } from '../../types';

interface AdminCommissionsTabProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function AdminCommissionsTab({ showToast }: AdminCommissionsTabProps) {
  const [rules, setRules] = useState<AdminCommissionRuleItem[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string; slug: string }>>([]);
  const [vendors, setVendors] = useState<Array<{ id: string; business_name: string }>>([]);
  const [loading, setLoading] = useState(true);

  const [ruleType, setRuleType] = useState<'GLOBAL' | 'CATEGORY' | 'VENDOR'>('CATEGORY');
  const [categoryId, setCategoryId] = useState('');
  const [vendorId, setVendorId] = useState('');
  const [percentage, setPercentage] = useState('12');
  const [ruleName, setRuleName] = useState('');
  const [saving, setSaving] = useState(false);

  const loadRules = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getAdminCommissions();
      setRules(res.results || []);
      setCategories(res.categories || []);
      setVendors(res.vendors || []);
      if (!categoryId && res.categories?.length) setCategoryId(res.categories[0].id);
      if (!vendorId && res.vendors?.length) setVendorId(res.vendors[0].id);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load commission rules', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast, categoryId, vendorId]);

  useEffect(() => {
    loadRules();
  }, [loadRules]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminService.createAdminCommission({
        name: ruleName.trim() || undefined,
        rule_type: ruleType,
        category_id: ruleType === 'CATEGORY' ? categoryId : undefined,
        vendor_id: ruleType === 'VENDOR' ? vendorId : undefined,
        percentage: Number(percentage) || 10,
      });
      showToast('Commission rule saved and active for new orders!', 'success');
      setRuleName('');
      await loadRules();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create rule', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (rule: AdminCommissionRuleItem) => {
    try {
      await adminService.updateAdminCommission(rule.id, { is_active: !rule.is_active });
      await loadRules();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update rule', 'error');
    }
  };

  const handleDelete = async (rule: AdminCommissionRuleItem) => {
    try {
      await adminService.deleteAdminCommission(rule.id);
      showToast('Commission rule removed', 'info');
      await loadRules();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to remove rule', 'error');
    }
  };

  const inputCls =
    'w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-[#059669]';

  return (
    <div className="space-y-5 font-sans antialiased">
      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] flex items-center justify-center">
              <Percent className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Store-wise &amp; Category-wise Commission Engine</h2>
              <p className="text-xs text-slate-500">
                Precedence: Store Override / Vendor Rule &gt; Category Rule &gt; Global Default Rate.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadRules}
            className="h-9 w-9 inline-flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#059669]' : ''}`} />
          </button>
        </div>

        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Scope</label>
            <select
              value={ruleType}
              onChange={(e) => setRuleType(e.target.value as 'GLOBAL' | 'CATEGORY' | 'VENDOR')}
              className={inputCls}
            >
              <option value="CATEGORY">Category-wise Commission</option>
              <option value="VENDOR">Store / Vendor Override</option>
              <option value="GLOBAL">Global Platform Default</option>
            </select>
          </div>

          {ruleType === 'CATEGORY' && (
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Category</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputCls}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {ruleType === 'VENDOR' && (
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Store / Vendor</label>
              <select value={vendorId} onChange={(e) => setVendorId(e.target.value)} className={inputCls}>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.business_name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Rate (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              required
              value={percentage}
              onChange={(e) => setPercentage(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Rule Label (Optional)</label>
            <input
              type="text"
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
              placeholder="e.g. Fresh Produce Fee"
              className={inputCls}
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={saving}
              className="w-full h-10 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
              <span>Save Rule</span>
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-2xs overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-600 font-semibold">
              <th className="p-3.5">Rule Name</th>
              <th className="p-3.5">Scope</th>
              <th className="p-3.5">Target (Store / Category)</th>
              <th className="p-3.5 text-right">Commission (%)</th>
              <th className="p-3.5 text-center">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rules.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500">
                  No custom commission rules configured yet (platform default 10% applies).
                </td>
              </tr>
            ) : (
              rules.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="p-3.5 font-bold text-slate-900">{r.name}</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold">
                      {r.rule_type}
                    </span>
                  </td>
                  <td className="p-3.5 text-slate-600">{r.vendor_name || r.category_name || 'All Stores & Categories'}</td>
                  <td className="p-3.5 text-right font-mono font-extrabold text-[#059669] tabular-nums">{r.percentage}%</td>
                  <td className="p-3.5 text-center">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(r)}
                      className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold cursor-pointer ${
                        r.is_active
                          ? 'bg-emerald-50 border-emerald-200 text-[#059669]'
                          : 'bg-slate-100 border-slate-200 text-slate-500'
                      }`}
                    >
                      {r.is_active ? 'Active' : 'Paused'}
                    </button>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(r)}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                      aria-label="Delete rule"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
