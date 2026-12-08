import React, { useState } from 'react';
import { CheckCircle2, Phone, Package, Store } from 'lucide-react';
import { TranslatorFn } from '../../i18n';
import { DeliveryTrackingTelemetry, Order, TrackingStep } from '../../types';
import { syncMilestoneSteps, normalizeOrderStatus } from '../../utils/orderMilestones';

interface OrderTrackingTimelineProps {
  steps: TrackingStep[];
  assignment: DeliveryTrackingTelemetry['assignment'];
  isCancelled: boolean;
  t: TranslatorFn;
  order?: Order | null;
  status?: string;
  fulfillmentId?: string | number;
  createdAt?: string;
  statusTimestamps?: Record<number, string>;
}

export default function OrderTrackingTimeline({
  steps,
  assignment,
  isCancelled,
  t,
  order,
  status,
  fulfillmentId,
  createdAt,
  statusTimestamps,
}: OrderTrackingTimelineProps) {
  const vendorGroups = order?.items_by_vendor || [];
  const hasMultipleVendors = vendorGroups.length > 1;
  const [selectedVendorIdx, setSelectedVendorIdx] = useState<number>(0);

  // Active vendor package (prefer explicit fulfillmentId when rendered for a single vendor fulfillment)
  const matchedVendorGroup =
    fulfillmentId != null
      ? vendorGroups.find((vg) => String(vg.fulfillment_id || '') === String(fulfillmentId))
      : undefined;
  const activeVendorGroup =
    matchedVendorGroup || (hasMultipleVendors ? vendorGroups[selectedVendorIdx] : vendorGroups[0]);
  const activeStatus = status || activeVendorGroup?.fulfillment_status || order?.status;
  const activeRawSteps =
    (activeVendorGroup?.tracking_updates && activeVendorGroup.tracking_updates.length > 0
      ? activeVendorGroup.tracking_updates
      : steps) || [];

  const syncedSteps = syncMilestoneSteps(
    activeStatus,
    activeRawSteps,
    order?.created_at || createdAt
  ).map((step, idx) =>
    step.done && !step.timestamp && statusTimestamps?.[idx]
      ? { ...step, timestamp: statusTimestamps[idx] }
      : step
  );

  return (
    <>
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs dark:bg-[#111827] dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="font-extrabold text-base text-slate-900 tracking-wide dark:text-slate-100">
              {t('track.milestonesTitle')}
            </h3>
            {hasMultipleVendors && (
              <p className="text-xs text-slate-500 mt-0.5 dark:text-slate-400">
                Multi-vendor delivery: each store fulfills and dispatches independently.
              </p>
            )}
          </div>

          {/* Multi-Vendor Sub-Order Tabs */}
          {hasMultipleVendors && (
            <div className="flex flex-wrap gap-2">
              {vendorGroups.map((vg, idx) => {
                const vStatus = vg.fulfillment_status || order?.status;
                const isSelected = selectedVendorIdx === idx;
                return (
                  <button
                    key={vg.fulfillment_id || idx}
                    type="button"
                    onClick={() => setSelectedVendorIdx(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-300 dark:bg-slate-800/70 dark:text-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>{vg.vendor?.name || `Vendor ${idx + 1}`}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                      }`}
                    >
                      {vStatus?.replace(/_/g, ' ')}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Milestone Progression */}
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
          {syncedSteps.map((step, idx) => {
            const isCompleted = step.done && !step.current;
            const isCurrent = Boolean(step.current && !isCancelled);

            return (
              <div key={idx} className="relative">
                <div
                  className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                    isCancelled
                      ? 'bg-rose-500 text-white'
                      : step.done
                      ? isCurrent
                        ? 'bg-emerald-600 text-white ring-4 ring-emerald-500/25 shadow-sm animate-pulse'
                        : 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-400 dark:bg-slate-700'
                  }`}
                >
                  {step.done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-3" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-slate-400" />
                  )}
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <h4
                      className={`text-sm font-bold ${
                        isCurrent
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : step.done
                          ? 'text-slate-900 dark:text-slate-100'
                          : 'text-slate-400'
                      }`}
                    >
                      {step.title}
                      {isCurrent && (
                        <span className="ml-2 text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                          Active
                        </span>
                      )}
                    </h4>
                    {step.timestamp && (
                      <span className="text-xs text-slate-500 font-medium tabular-nums dark:text-slate-400">
                        {step.timestamp}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 mt-0.5 dark:text-slate-400">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {assignment?.agent && !isCancelled && (
        <div className="p-5 rounded-3xl bg-white border border-slate-200/90 flex items-center justify-between gap-4 dark:bg-[#111827] dark:border-slate-800">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-base flex items-center justify-center shrink-0 dark:bg-emerald-950/60 dark:text-emerald-300">
              {assignment.agent.full_name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">{assignment.agent.full_name}</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {assignment.agent.vehicle_type} · {assignment.agent.vehicle_number} · ★ {assignment.agent.rating}
              </p>
            </div>
          </div>
          <a
            href={`tel:${assignment.agent.phone || assignment.agent.phone_number}`}
            className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-sm flex items-center gap-1.5 border border-emerald-200 dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-400"
          >
            <Phone className="w-4 h-4" />
            <span>{assignment.agent.phone || assignment.agent.phone_number}</span>
          </a>
        </div>
      )}
    </>
  );
}
