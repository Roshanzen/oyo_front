import React from 'react';
import {
  Bike,
  Calendar,
  CircleDollarSign,
  Package,
  Percent,
  RotateCcw,
  ShoppingBag,
  Store,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AdminOverviewResponse } from '../../types';

interface AdminOverviewTabProps {
  overview: AdminOverviewResponse | null;
  loading: boolean;
  dateFrom: string;
  dateTo: string;
  onChangeDateFrom: (v: string) => void;
  onChangeDateTo: (v: string) => void;
  onClearDates: () => void;
  formatPrice: (n: number) => string;
}

export default function AdminOverviewTab({
  overview,
  loading,
  dateFrom,
  dateTo,
  onChangeDateFrom,
  onChangeDateTo,
  onClearDates,
  formatPrice,
}: AdminOverviewTabProps) {
  const kpis = overview?.kpis;

  return (
    <div className="space-y-5 font-sans antialiased text-slate-900">
      {/* Compact Date Range Filter Bar */}
      <div className="px-4 py-3 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <Calendar className="w-4 h-4 text-[#059669]" />
          <span>Date Range Filter</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => onChangeDateFrom(e.target.value)}
            aria-label="Date from"
            className="h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-700 font-mono tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
          />
          <span className="text-xs font-medium text-slate-400">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => onChangeDateTo(e.target.value)}
            aria-label="Date to"
            className="h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-700 font-mono tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
          />
          {(dateFrom || dateTo) && (
            <button
              type="button"
              onClick={onClearDates}
              className="h-9 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs text-slate-600 font-semibold cursor-pointer transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {loading && !overview ? (
        <div className="p-12 text-center text-sm text-slate-500 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          Loading platform overview metrics...
        </div>
      ) : kpis ? (
        <>
          {/* 8-Card KPI Metric Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* 1. Total GMV */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-emerald-300/80 transition-all flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">Total GMV</span>
                <span className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                  <CircleDollarSign className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <p className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900 font-mono tabular-nums">
                  {formatPrice(kpis.total_gmv)}
                </p>
              </div>
              <p className="mt-2 text-[11px] font-medium text-slate-500">
                Gross merchandise value
              </p>
            </div>

            {/* 2. Total / Pending Orders */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-emerald-300/80 transition-all flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  Total / Pending Orders
                </span>
                <span className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2 flex-wrap">
                <p className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900 font-mono tabular-nums">
                  {kpis.total_orders}
                </p>
                <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-semibold font-mono tabular-nums">
                  {kpis.pending_orders} live
                </span>
              </div>
              <p className="mt-2 text-[11px] font-medium text-slate-500 font-mono tabular-nums">
                Completed: {kpis.completed_orders} · Cancelled: {kpis.cancelled_orders ?? 0}
              </p>
            </div>

            {/* 3. Active Stores / Pending KYC */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-emerald-300/80 transition-all flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  Active Stores / Pending KYC
                </span>
                <span className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                  <Store className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <p className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900 font-mono tabular-nums">
                  {kpis.active_vendors} / {kpis.pending_seller_approvals}
                </p>
              </div>
              <p className="mt-2 text-[11px] font-medium text-slate-500 font-mono tabular-nums">
                Registered Vendors: {kpis.total_vendors ?? kpis.active_vendors} · Rejected: {kpis.rejected_applications ?? 0}
              </p>
            </div>

            {/* 4. Platform Commission */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-emerald-300/80 transition-all flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  Platform Commission
                </span>
                <span className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                  <Percent className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <p className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900 font-mono tabular-nums">
                  {formatPrice(kpis.platform_commission ?? 0)}
                </p>
              </div>
              <p className="mt-2 text-[11px] font-medium text-slate-500">
                Net marketplace earnings
              </p>
            </div>

            {/* 5. Products / Pending / Low Stock */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-emerald-300/80 transition-all flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  Products / Pending / Low Stock
                </span>
                <span className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                  <Package className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <p className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900 font-mono tabular-nums">
                  {kpis.total_products ?? 0} / {kpis.pending_products ?? 0} / {kpis.low_stock_products ?? 0}
                </p>
              </div>
              <p className="mt-2 text-[11px] font-medium text-slate-500">
                Catalog &amp; inventory health
              </p>
            </div>

            {/* 6. Total Users / Customers */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-emerald-300/80 transition-all flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  Total Users / Customers
                </span>
                <span className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <p className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900 font-mono tabular-nums">
                  {kpis.total_users ?? 0} / {kpis.total_customers ?? 0}
                </p>
              </div>
              <p className="mt-2 text-[11px] font-medium text-slate-500">
                Verified global SSO accounts
              </p>
            </div>

            {/* 7. Processed Refunds / Open */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-emerald-300/80 transition-all flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  Processed Refunds / Open
                </span>
                <span className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                  <RotateCcw className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <p className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900 font-mono tabular-nums">
                  {formatPrice(kpis.total_refunds ?? 0)} ({kpis.pending_refunds})
                </p>
              </div>
              <p className="mt-2 text-[11px] font-medium text-slate-500">
                {kpis.pending_refunds === 0
                  ? 'Zero pending disputes'
                  : `${kpis.pending_refunds} open refund dispute${kpis.pending_refunds === 1 ? '' : 's'}`}
              </p>
            </div>

            {/* 8. Fleet Riders (Avail / Busy / Total) */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-emerald-300/80 transition-all flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  Fleet Riders (Avail / Busy / Total)
                </span>
                <span className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                  <Bike className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <p className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900 font-mono tabular-nums">
                  {kpis.delivery_agent_stats?.available ?? 0} /{' '}
                  {kpis.delivery_agent_stats?.busy ?? 0} /{' '}
                  {kpis.delivery_agent_stats?.total ?? 0}
                </p>
              </div>
              <p className="mt-2 text-[11px] font-medium text-slate-500">
                Active delivery dispatch pool
              </p>
            </div>
          </div>

          {/* Executive Profitability & Growth Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-semibold text-slate-500 block">Average Order Value (AOV)</span>
              <p className="mt-2 text-xl font-extrabold text-slate-900 font-mono tabular-nums">
                {formatPrice(kpis.average_order_value ?? 0)}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-semibold text-slate-500 block">Gross Profit</span>
              <p className="mt-2 text-xl font-extrabold text-[#059669] font-mono tabular-nums">
                {formatPrice(kpis.gross_profit ?? 0)}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-semibold text-slate-500 block">Net Profit</span>
              <p className="mt-2 text-xl font-extrabold text-slate-900 font-mono tabular-nums">
                {formatPrice(kpis.net_profit ?? 0)}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-semibold text-slate-500 block">Sales Growth (%)</span>
              <p className="mt-2 text-xl font-extrabold text-[#059669] font-mono tabular-nums">
                {(kpis.sales_growth_percentage ?? 0) >= 0 ? '+' : ''}
                {kpis.sales_growth_percentage ?? 0}%
              </p>
            </div>
          </div>

          {/* Top Performing Vendors Leaderboard */}
          {Array.isArray(overview?.top_performing_vendors) && overview.top_performing_vendors.length > 0 && (
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
              <h2 className="text-base font-bold text-slate-900 mb-3">Top Performing Vendors</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-600 font-semibold">
                      <th className="p-3">Merchant Store</th>
                      <th className="p-3 text-center">Orders Fulfilled</th>
                      <th className="p-3 text-right">Gross Sales</th>
                      <th className="p-3 text-right">Commission Generated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {overview.top_performing_vendors.map((tv) => (
                      <tr key={tv.vendor_id}>
                        <td className="p-3 font-bold text-slate-900">{tv.business_name}</td>
                        <td className="p-3 text-center font-mono tabular-nums">{tv.orders_fulfilled}</td>
                        <td className="p-3 text-right font-mono tabular-nums font-semibold">
                          {formatPrice(Number(tv.total_sales || 0))}
                        </td>
                        <td className="p-3 text-right font-mono tabular-nums font-bold text-[#059669]">
                          {formatPrice(Number(tv.platform_commission || 0))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Daily Order Revenue Trend Chart Card */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">
                Daily Order Revenue Trend
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] text-[11px] font-semibold">
                PostgreSQL Live
              </span>
            </div>
            {overview?.revenue_series && overview.revenue_series.length > 0 ? (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={overview.revenue_series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="adminRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#059669" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e2e8f0',
                        borderRadius: '12px',
                        color: '#0f172a',
                        fontSize: '12px',
                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#059669"
                      strokeWidth={2.5}
                      fill="url(#adminRevenueGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-sm text-slate-500 py-10 text-center">
                No non-cancelled orders recorded in this range.
              </p>
            )}
          </div>

          {/* Recent Activity Lists */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-3">Recent Orders</h3>
              {overview?.recent_orders && overview.recent_orders.length > 0 ? (
                <div className="space-y-2.5">
                  {overview.recent_orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/70 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 font-mono tabular-nums truncate">
                          {ord.order_number}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {ord.customer_name} · {ord.payment_method} ({ord.payment_status})
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-slate-900 font-mono tabular-nums">
                          {formatPrice(ord.grand_total)}
                        </p>
                        <span className="inline-block mt-0.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669]">
                          {ord.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">
                  No orders recorded in this range.
                </p>
              )}
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 mb-3">Recent Seller Applications</h3>
              {overview?.recent_applications && overview.recent_applications.length > 0 ? (
                <div className="space-y-2.5">
                  {overview.recent_applications.map((app) => (
                    <div
                      key={app.id}
                      className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/70 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {app.business_name}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {app.full_name} · {app.email}
                        </p>
                      </div>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 shrink-0">
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">
                  No seller applications recorded yet.
                </p>
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
