import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield, Sparkles } from 'lucide-react';
import { Language, UserProfile } from '../../types';
import { isUserAdmin } from '../../utils';

interface AdminAuthViewProps {
  user: UserProfile | null;
  language: Language;
  identifier: string;
  password: string;
  authLoading: boolean;
  onChangeIdentifier: (v: string) => void;
  onChangePassword: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onQuickDemoAdmin: () => void;
  onLogout: () => void;
}

export default function AdminAuthView({
  user,
  language,
  identifier,
  password,
  authLoading,
  onChangeIdentifier,
  onChangePassword,
  onSubmit,
  onQuickDemoAdmin,
  onLogout,
}: AdminAuthViewProps) {
  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] text-slate-900 py-10 px-4 font-sans antialiased">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>{language === 'ne' ? 'स्टोरमा फर्कनुहोस्' : 'Back to Storefront'}</span>
          </Link>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 text-[#4F46E5] border border-indigo-200">
            RBAC Admin Portal
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center mx-auto border border-indigo-100">
              <Shield className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">OyoPasal Admin Console</h1>
            <p className="text-sm text-slate-500">
              {user
                ? `Signed in as ${user.email} (${user.role}). Administrator role required.`
                : 'Sign in with administrator credentials to manage vendors, dispatch, refunds, and payouts.'}
            </p>
          </div>

          {user && !isUserAdmin(user) && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between">
              <span>Current session does not have admin privileges.</span>
              <button onClick={onLogout} className="font-bold underline cursor-pointer">
                Sign Out
              </button>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Admin Email</label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => onChangeIdentifier(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#4F46E5]/20 focus:border-[#4F46E5] transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => onChangePassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#4F46E5]/20 focus:border-[#4F46E5] transition-colors"
              />
            </div>
            <button
              type="submit"
              disabled={authLoading}
              className="w-full h-11 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold text-sm shadow-2xs transition-colors cursor-pointer"
            >
              {authLoading ? 'Signing in...' : 'Sign In as Administrator'}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={authLoading}
              onClick={onQuickDemoAdmin}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 text-[#4F46E5] font-semibold text-xs flex items-center justify-center gap-2 border border-slate-200 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Quick Seeded Admin Access (admin@oyopasal.np)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
