import React from 'react';
import { Leaf, Sprout, Utensils } from 'lucide-react';

export const EDIBLE_PACK_PRESETS = [
  'per 250 g',
  'per 500 g',
  'per 1 kg',
  'per Dozen',
  'per Plate',
  'per Pack',
  'per Litre',
];

const PREP_NOTE_PRESETS = [
  'Farm Fresh Today',
  'Prepared Fresh on Order',
  'Same-Day Harvest',
];

interface FreshFoodDetailsCardProps {
  unitLabel: string;
  setUnitLabel: (v: string) => void;
  isOrganic: boolean;
  setIsOrganic: (v: boolean) => void;
  isVeg: boolean | null;
  setIsVeg: (v: boolean | null) => void;
  prepOrHarvestNote: string;
  setPrepOrHarvestNote: (v: string) => void;
  onSyncLegacyUnit?: (v: string) => void;
}

export default function FreshFoodDetailsCard({
  unitLabel,
  setUnitLabel,
  isOrganic,
  setIsOrganic,
  isVeg,
  setIsVeg,
  prepOrHarvestNote,
  setPrepOrHarvestNote,
  onSyncLegacyUnit,
}: FreshFoodDetailsCardProps) {
  const selectUnit = (preset: string) => {
    const next = unitLabel === preset ? '' : preset;
    setUnitLabel(next);
    if (next) {
      onSyncLegacyUnit?.(next);
    }
  };

  const togglePreparedFresh = () => {
    const target = 'Prepared Fresh on Order';
    setPrepOrHarvestNote(prepOrHarvestNote === target ? '' : target);
  };

  return (
    <div
      data-testid="fresh-food-details-card"
      className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-4"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 text-[#059669] flex items-center justify-center shrink-0">
          <Sprout className="w-4.5 h-4.5" />
        </div>
        <div>
          <h3 className="text-base font-extrabold tracking-tight text-slate-900">
            Fresh Food &amp; Produce Details
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Set portion size, organic status, dietary tag &amp; freshness note for fast perishable delivery
          </p>
        </div>
      </div>

      {/* Unit / Pack Size Selector */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-700">
          Unit / Pack Size
        </label>
        <div className="flex flex-wrap gap-1.5">
          {EDIBLE_PACK_PRESETS.map((preset) => {
            const active = unitLabel === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => selectUnit(preset)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#059669] text-white border-[#059669]'
                    : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-emerald-300'
                }`}
              >
                {preset}
              </button>
            );
          })}
        </div>
        <input
          type="text"
          value={unitLabel}
          onChange={(e) => {
            setUnitLabel(e.target.value);
            if (e.target.value.trim()) onSyncLegacyUnit?.(e.target.value.trim());
          }}
          placeholder="Or type custom unit label (e.g. 500 g pack, 1 Plate)"
          className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#059669]"
        />
      </div>

      {/* Dietary & Freshness Toggles */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-700">
          Dietary &amp; Origin Tags
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setIsOrganic(!isOrganic)}
            aria-pressed={isOrganic}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
              isOrganic
                ? 'bg-emerald-50 border-[#059669] text-[#059669]'
                : 'bg-[#F8FAFC] border-slate-200 text-slate-700 hover:border-slate-300'
            }`}
          >
            <Leaf className="w-3.5 h-3.5" />
            <span>100% Organic</span>
          </button>

          <button
            type="button"
            onClick={() => setIsVeg(isVeg === true ? null : true)}
            aria-pressed={isVeg === true}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
              isVeg === true
                ? 'bg-emerald-50 border-emerald-600 text-emerald-700'
                : 'bg-[#F8FAFC] border-slate-200 text-slate-700 hover:border-slate-300'
            }`}
          >
            <span className="w-3 h-3 rounded-xs border border-emerald-600 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            </span>
            <span>Pure Veg</span>
          </button>

          <button
            type="button"
            onClick={() => setIsVeg(isVeg === false ? null : false)}
            aria-pressed={isVeg === false}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
              isVeg === false
                ? 'bg-rose-50 border-rose-500 text-rose-700'
                : 'bg-[#F8FAFC] border-slate-200 text-slate-700 hover:border-slate-300'
            }`}
          >
            <span className="w-3 h-3 rounded-xs border border-rose-600 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
            </span>
            <span>Non-Veg</span>
          </button>

          <button
            type="button"
            onClick={togglePreparedFresh}
            aria-pressed={prepOrHarvestNote === 'Prepared Fresh on Order'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
              prepOrHarvestNote === 'Prepared Fresh on Order'
                ? 'bg-amber-50 border-amber-500 text-amber-800'
                : 'bg-[#F8FAFC] border-slate-200 text-slate-700 hover:border-slate-300'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Prepared Fresh on Order</span>
          </button>
        </div>
      </div>

      {/* Harvest / Prep Note */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-slate-700">
          Harvest / Kitchen Freshness Note (Optional)
        </label>
        <div className="flex flex-wrap gap-1.5 mb-1">
          {PREP_NOTE_PRESETS.map((note) => (
            <button
              key={note}
              type="button"
              onClick={() => setPrepOrHarvestNote(prepOrHarvestNote === note ? '' : note)}
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer ${
                prepOrHarvestNote === note
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {note}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={prepOrHarvestNote}
          onChange={(e) => setPrepOrHarvestNote(e.target.value)}
          placeholder="e.g. Farm Fresh Today, Same-Day Harvest"
          className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#059669]"
        />
      </div>
    </div>
  );
}
