import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  ShoppingBag,
  TrendingUp,
  Wallet,
  XCircle,
} from 'lucide-react';
import { SellerDashboardStats, SellerFulfillmentItem } from '../../types';
import SellerVisualSummary from './SellerVisualSummary';

interface SellerDashboardOverviewProps {
  vendorId: string;
  vendorName: string;
  stats: SellerDashboardStats | null;
  orders: SellerFulfillmentItem[];
  formatPrice: (n: number) => string;
  onNavigateTab: (tab: any) => void;
}

export default function SellerDashboardOverview({
  vendorId,
  vendorName,
  stats,
  orders = [],
  formatPrice,
  onNavigateTab,
}: SellerDashboardOverviewProps) {
  const recentOrders = Array.isArray(orders) ? orders.slice(0, 6) : [];

  const kpiCards = [
    {
      label: "Today's Sales",
      value: formatPrice(stats?.today_sales ?? 0),
      icon: TrendingUp,
      tone: 'text-[#059669] bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Monthly Sales',
      value: formatPrice(stats?.monthly_sales ?? 0),
      icon: DollarSign,
      tone: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Total Sales',
      value: formatPrice(stats?.total_sales ?? stats?.total_revenue ?? 0),
      icon: Wallet,
      tone: 'text-slate-900 bg-slate-50 border-slate-200',
    },
    {
      label: 'Total Earnings',
      value: formatPrice(stats?.net_earnings ?? 0),
      icon: Wallet,
      tone: 'text-[#059669] bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Available Balance',
      value: formatPrice(stats?.available_balance ?? 0),
      icon: CheckCircle2,
      tone: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Pending Payout',
      value: formatPrice(stats?.pending_payout ?? 0),
      icon: Clock,
      tone: 'text-sky-700 bg-sky-50 border-sky-200',
    },
    {
      label: 'Total Orders',
      value: String(stats?.total_orders ?? orders.length ?? 0),
      icon: ShoppingBag,
      tone: 'text-slate-900 bg-slate-50 border-slate-200',
    },
    {
      label: 'Pending Orders',
      value: String(stats?.pending_orders ?? 0),
      icon: Clock,
      tone: 'text-amber-700 bg-amber-50 border-amber-200',
    },
    {
      label: 'Processing Orders',
      value: String(stats?.processing_orders ?? 0),
      icon: Package,
      tone: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    },
    {
      label: 'Completed Orders',
      value: String(stats?.completed_orders ?? 0),
      icon: CheckCircle2,
      tone: 'text-[#059669] bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Cancelled Orders',
      value: String(stats?.cancelled_orders ?? 0),
      icon: XCircle,
      tone: 'text-rose-700 bg-rose-50 border-rose-200',
    },
    {
      label: 'Total Products',
      value: String(stats?.total_products ?? 0),
      icon: Package,
      tone: 'text-slate-900 bg-slate-50 border-slate-200',
    },
    {
      label: 'Low Stock Products',
      value: String(stats?.low_stock_count ?? 0),
      icon: AlertTriangle,
      tone:
        (stats?.low_stock_count ?? 0) > 0
          ? 'text-rose-700 bg-rose-50 border-rose-200'
          : 'text-slate-700 bg-slate-50 border-slate-200',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 13-KPI Executive Merchant Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
        {kpiCards.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs flex items-start justify-between gap-2"
            >
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-slate-500 block truncate">{k.label}</span>
                <strong className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums mt-1 block">
                  {k.value}
                </strong>
              </div>
              <span className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${k.tone}`}>
                <Icon className="w-4 h-4" />
              </span>
            </div>
          );
        })}
      </div>

      {/* Sales Graph & Analytics */}
      <SellerVisualSummary vendorId={vendorId} vendorName={vendorName} />

      {/* Recent Orders Snapshot */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Recent Orders</h3>
            <p className="text-xs text-slate-500">Latest incoming and fulfilled customer sub-orders</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('orders')}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#059669] border border-emerald-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Manage All Orders</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200">
            No customer orders recorded yet for {vendorName}.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3">Order #</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Net Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((o) => (
                  <tr key={o.fulfillment_id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-bold text-slate-900 tabular-nums">{o.order_number}</td>
                    <td className="py-2.5 px-3 text-slate-700">{o.customer_name}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        {o.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold tabular-nums text-[#059669]">
                      {formatPrice(o.net_payout)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
