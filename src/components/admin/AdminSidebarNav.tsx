import React from 'react';
import { Shield, X } from 'lucide-react';
import { AdminTab } from '../../hooks/useAdminPortal';

export interface AdminNavItem {
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface AdminSidebarNavProps {
  items: AdminNavItem[];
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onCloseMobile?: () => void;
  isDrawer?: boolean;
}

export default function AdminSidebarNav({
  items,
  activeTab,
  onSelectTab,
  onCloseMobile,
  isDrawer = false,
}: AdminSidebarNavProps) {
  const handleSelect = (tab: AdminTab) => {
    onSelectTab(tab);
    onCloseMobile?.();
  };

  return (
    <div className="flex h-full flex-col bg-white px-0.5 py-1">
      {/* Top Brand Header */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center shadow-sm shadow-indigo-600/20 shrink-0">
            <Shield className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900 tracking-tight truncate">
              Admin Console
            </h2>
            <p className="text-[11px] text-slate-500 truncate">
              Governance &amp; Operations
            </p>
          </div>
        </div>
        {isDrawer && onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close console menu"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Vertically Scrollable Navigation List */}
      <nav
        aria-label="Admin sections"
        className="flex-1 overflow-y-auto sidebar-scroll px-3 py-3.5 space-y-1"
      >
        {items.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelect(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full rounded-xl px-3.5 py-2.5 text-[13px] flex items-center gap-3 text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                isActive
                  ? 'bg-[#4F46E5] text-white font-semibold shadow-sm shadow-indigo-600/20'
                  : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
