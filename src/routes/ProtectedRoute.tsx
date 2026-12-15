import React from 'react';
import { Lock, LogIn, ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks';
import { UserRole } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  requireAuth?: boolean;
}

export function ProtectedRoute({
  children,
  allowedRoles,
  requireAuth = true,
}: ProtectedRouteProps) {
  const { user, setLoginModalOpen } = useAuth();

  if (requireAuth && !user) {
    return (
      <div className="min-h-[60vh] w-full flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 text-center shadow-lg space-y-4 dark:bg-[#111827] dark:border-slate-800">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto dark:bg-emerald-950/60 dark:text-emerald-400">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">Sign In Required</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Please sign in to your OyoPasal account to access this page.
          </p>
          <button
            type="button"
            onClick={() => setLoginModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In</span>
          </button>
        </div>
      </div>
    );
  }

  const normalizedRole = String(user?.role || 'customer').toUpperCase();
  const hasAllowedRole =
    !allowedRoles ||
    allowedRoles.some((r) => String(r).toUpperCase() === normalizedRole);

  if (allowedRoles && user && !hasAllowedRole) {
    return (
      <div className="min-h-[60vh] w-full flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 text-center shadow-lg space-y-3 dark:bg-[#111827] dark:border-slate-800">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto dark:bg-rose-950/50">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">Access Restricted</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Your account does not have permission to view this portal.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
