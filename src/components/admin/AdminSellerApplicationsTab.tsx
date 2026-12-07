import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Building,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  HelpCircle,
  History,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Store,
  User,
  X,
} from 'lucide-react';
import {
  sellerOnboardingService,
  SellerApplicationItem,
  SellerApplicationSummary,
} from '../../services/sellerOnboardingService';
import { useApp } from '../../context';

export default function AdminSellerApplicationsTab() {
  const { showToast } = useApp();

  const [loading, setLoading] = useState(false);
  const [applications, setApplications] = useState<SellerApplicationItem[]>([]);
  const [summary, setSummary] = useState<SellerApplicationSummary>({
    total: 0,
    pending: 0,
    under_review: 0,
    approved: 0,
    invitation_sent: 0,
    active: 0,
    rejected: 0,
  });

  // Filters
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Selected for Review Modal
  const [selectedApp, setSelectedApp] = useState<SellerApplicationItem | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Action Modals State
  const [actionLoading, setActionLoading] = useState(false);
  const [internalNote, setInternalNote] = useState('');
  const [rejectionModalOpen, setRejectionModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [requestInfoModalOpen, setRequestInfoModalOpen] = useState(false);
  const [additionalInfoText, setAdditionalInfoText] = useState('');

  const loadApplications = async () => {
    setLoading(true);
    try {
      const res = await sellerOnboardingService.getAdminApplications({
        status: statusFilter,
        search: searchQuery.trim(),
        page,
      });

      if (res.results) {
        setApplications(res.results.applications || []);
        if (res.results.summary) {
          setSummary(res.results.summary);
        }
      }
      setTotalCount(res.count || 0);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load seller applications';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, [statusFilter, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadApplications();
  };

  const handleOpenDetail = async (app: SellerApplicationItem) => {
    setSelectedApp(app);
    setDetailLoading(true);
    try {
      const res = await sellerOnboardingService.getAdminApplicationDetail(app.id);
      if (res.application) {
        setSelectedApp(res.application);
      }
    } catch (err) {
      console.error('Failed to load application details', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleMoveUnderReview = async () => {
    if (!selectedApp) return;
    setActionLoading(true);
    try {
      await sellerOnboardingService.updateApplicationStatus(selectedApp.id, {
        status: 'UNDER_REVIEW',
        notes: internalNote.trim() || 'Application moved to Under Review for KYC verification.',
      });
      showToast(`Application ${selectedApp.application_number} moved to Under Review.`, 'success');
      setInternalNote('');
      await handleOpenDetail(selectedApp);
      await loadApplications();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update status';
      showToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedApp) return;
    setActionLoading(true);
    try {
      const frontendOrigin = window.location.origin;
      const res = await sellerOnboardingService.approveApplication(selectedApp.id, frontendOrigin);
      showToast(res.message, 'success');
      await handleOpenDetail(selectedApp);
      await loadApplications();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to approve application';
      showToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedApp || !rejectionReason.trim()) {
      showToast('A rejection reason is required.', 'error');
      return;
    }
    setActionLoading(true);
    try {
      await sellerOnboardingService.rejectApplication(selectedApp.id, rejectionReason.trim(), internalNote.trim());
      showToast(`Application ${selectedApp.application_number} has been rejected.`, 'success');
      setRejectionModalOpen(false);
      setRejectionReason('');
      setInternalNote('');
      await handleOpenDetail(selectedApp);
      await loadApplications();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to reject application';
      showToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRequestInfo = async () => {
    if (!selectedApp || !additionalInfoText.trim()) {
      showToast('Please specify the additional information required.', 'error');
      return;
    }
    setActionLoading(true);
    try {
      await sellerOnboardingService.updateApplicationStatus(selectedApp.id, {
        additional_info: additionalInfoText.trim(),
        notes: internalNote.trim() || 'Additional verification information requested from applicant.',
      });
      showToast('Additional information request sent to applicant.', 'success');
      setRequestInfoModalOpen(false);
      setAdditionalInfoText('');
      setInternalNote('');
      await handleOpenDetail(selectedApp);
      await loadApplications();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to request info';
      showToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResendInvitation = async () => {
    if (!selectedApp) return;
    setActionLoading(true);
    try {
      const frontendOrigin = window.location.origin;
      const res = await sellerOnboardingService.resendInvitation(selectedApp.id, frontendOrigin);
      showToast(res.message, 'success');
      await handleOpenDetail(selectedApp);
      await loadApplications();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to resend invitation';
      showToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!selectedApp || !internalNote.trim()) return;
    setActionLoading(true);
    try {
      await sellerOnboardingService.updateApplicationStatus(selectedApp.id, {
        notes: internalNote.trim(),
      });
      showToast('Internal note saved.', 'success');
      setInternalNote('');
      await handleOpenDetail(selectedApp);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save note';
      showToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'UNDER_REVIEW':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'APPROVED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'INVITATION_SENT':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'ACTIVE':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'REJECTED':
        return 'bg-rose-50 text-rose-600 border-rose-200';
      case 'SUSPENDED':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const safeApplications = Array.isArray(applications) ? applications : [];

  return (
    <div className="space-y-6 font-sans antialiased">
      {/* 1. Dashboard Overview Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="bg-white border border-slate-200/80 shadow-2xs rounded-2xl p-4 text-center">
          <span className="text-xs font-semibold text-slate-500 block mb-1">Total Apps</span>
          <span className="text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums">{summary.total}</span>
        </div>
        <div className="bg-white border border-slate-200/80 shadow-2xs rounded-2xl p-4 text-center">
          <span className="text-xs font-semibold text-amber-700 block mb-1">Pending</span>
          <span className="text-2xl font-extrabold tracking-tight text-amber-600 tabular-nums">{summary.pending}</span>
        </div>
        <div className="bg-white border border-slate-200/80 shadow-2xs rounded-2xl p-4 text-center">
          <span className="text-xs font-semibold text-blue-700 block mb-1">Under Review</span>
          <span className="text-2xl font-extrabold tracking-tight text-blue-600 tabular-nums">{summary.under_review}</span>
        </div>
        <div className="bg-white border border-slate-200/80 shadow-2xs rounded-2xl p-4 text-center">
          <span className="text-xs font-semibold text-emerald-700 block mb-1">Approved</span>
          <span className="text-2xl font-extrabold tracking-tight text-[#059669] tabular-nums">{summary.approved}</span>
        </div>
        <div className="bg-white border border-slate-200/80 shadow-2xs rounded-2xl p-4 text-center">
          <span className="text-xs font-semibold text-emerald-700 block mb-1">Invited</span>
          <span className="text-2xl font-extrabold tracking-tight text-emerald-600 tabular-nums">{summary.invitation_sent}</span>
        </div>
        <div className="bg-white border border-slate-200/80 shadow-2xs rounded-2xl p-4 text-center">
          <span className="text-xs font-semibold text-teal-700 block mb-1">Active Vendors</span>
          <span className="text-2xl font-extrabold tracking-tight text-teal-600 tabular-nums">{summary.active}</span>
        </div>
        <div className="bg-white border border-slate-200/80 shadow-2xs rounded-2xl p-4 text-center">
          <span className="text-xs font-semibold text-rose-600 block mb-1">Rejected</span>
          <span className="text-2xl font-extrabold tracking-tight text-rose-600 tabular-nums">{summary.rejected}</span>
        </div>
      </div>

      {/* 2. Controls & Filter Bar */}
      <div className="bg-white border border-slate-200/80 shadow-2xs rounded-2xl p-3.5 flex flex-col md:flex-row items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full md:w-auto flex-1 max-w-lg">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reference, store, applicant, username, email, phone..."
              className="w-full h-10 pl-9 pr-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] transition-colors"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold cursor-pointer shadow-2xs transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Status:</span>
          </span>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending Review</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="APPROVED">Approved</option>
            <option value="INVITATION_SENT">Invitation Sent</option>
            <option value="ACTIVE">Active Vendors</option>
            <option value="REJECTED">Rejected</option>
            <option value="SUSPENDED">Suspended</option>
          </select>

          <button
            type="button"
            onClick={loadApplications}
            className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold cursor-pointer transition-colors"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#059669]' : ''}`} />
          </button>
        </div>
      </div>

      {/* 3. Applications Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-2xs">
        {loading && safeApplications.length === 0 ? (
          <div className="py-16 text-center text-slate-500 space-y-3">
            <div className="w-8 h-8 border-2 border-[#059669] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-medium">Loading seller applications from database...</p>
          </div>
        ) : safeApplications.length === 0 ? (
          <div className="py-16 text-center text-slate-500 space-y-2">
            <Store className="w-10 h-10 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-slate-900">No seller applications found</p>
            <p className="text-xs text-slate-500">Applications submitted through the public portal will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 border-collapse">
              <thead className="bg-[#F8FAFC] text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Ref Number</th>
                  <th className="py-3 px-4">Store Name</th>
                  <th className="py-3 px-4">Applicant</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Submitted</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {safeApplications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-[#059669] tabular-nums">
                      {app.application_number}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 max-w-[180px] truncate">
                      {app.business_name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      {app.full_name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <div className="tabular-nums">{app.phone}</div>
                      {app.username && (
                        <div className="text-[11px] font-mono font-semibold text-[#059669]">@{app.username}</div>
                      )}
                      {app.email && (
                        <div className="text-[11px] text-slate-500">{app.email}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {app.business_category}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {app.district}, {app.province?.split(' ')[0]}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap tabular-nums">
                      {new Date(app.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wide ${getStatusBadge(
                          app.status
                        )}`}
                      >
                        {app.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleOpenDetail(app)}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#059669]" />
                        <span>Review</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. Application Details & Review Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-slate-900/40 backdrop-blur-xs select-none">
          <div className="relative w-full max-w-4xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-[#F8FAFC] shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#059669] text-white flex items-center justify-center">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-bold text-slate-900">{selectedApp.business_name}</h2>
                    <span className="font-mono text-xs text-[#059669] font-bold bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                      {selectedApp.application_number}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Category: {selectedApp.business_category} · Submitted {new Date(selectedApp.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`px-3 py-1 rounded-full border text-[11px] font-bold uppercase tracking-wide ${getStatusBadge(
                    selectedApp.status
                  )}`}
                >
                  {selectedApp.status.replace('_', ' ')}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedApp(null)}
                  className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1 bg-white">
              {detailLoading && (
                <div className="py-4 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-[#059669] border-t-transparent rounded-full animate-spin" />
                  <span>Loading full records and audit history...</span>
                </div>
              )}

              {/* Action Buttons Toolbar */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 flex flex-wrap items-center gap-2 justify-between">
                <div className="flex items-center gap-2 flex-wrap">
                  {['PENDING'].includes(selectedApp.status) && (
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={handleMoveUnderReview}
                      className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>Move to Under Review</span>
                    </button>
                  )}

                  {['PENDING', 'UNDER_REVIEW'].includes(selectedApp.status) && (
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={handleApprove}
                      className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-2xs disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {selectedApp.has_credentials || selectedApp.username
                          ? 'Approve & Activate Store'
                          : 'Approve & Send Invitation'}
                      </span>
                    </button>
                  )}

                  {['PENDING', 'UNDER_REVIEW'].includes(selectedApp.status) && (
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() => setRequestInfoModalOpen(true)}
                      className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Request Additional Info</span>
                    </button>
                  )}

                  {['INVITATION_SENT', 'APPROVED'].includes(selectedApp.status) && !(selectedApp.has_credentials || selectedApp.username) && (
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={handleResendInvitation}
                      className="px-3.5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Resend Activation Email</span>
                    </button>
                  )}

                  {!['REJECTED', 'ACTIVE'].includes(selectedApp.status) && (
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() => setRejectionModalOpen(true)}
                      className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject Application</span>
                    </button>
                  )}
                </div>

                <div className="text-xs text-slate-500">
                  Reviewed by: <span className="font-semibold text-slate-800">{selectedApp.reviewed_by_email || 'Pending'}</span>
                </div>
              </div>

              {/* Information Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Applicant Info */}
                <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-slate-200/80 space-y-3">
                  <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2">
                    <User className="w-4 h-4 text-[#059669]" />
                    <span>Applicant Details</span>
                  </h3>
                  <div className="text-xs space-y-2">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Full Name</span>
                      <span className="font-semibold text-slate-900">{selectedApp.full_name}</span>
                    </div>
                    {selectedApp.username && (
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Store Username</span>
                        <span className="font-mono font-bold text-[#059669]">@{selectedApp.username}</span>
                      </div>
                    )}
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Email</span>
                      <span className="font-semibold text-slate-900">{selectedApp.email || 'Not provided'}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Login Mode</span>
                      <span className="font-semibold text-slate-800">
                        {selectedApp.has_credentials || selectedApp.username
                          ? 'Instant Username + Password'
                          : 'Email Activation Invite'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Mobile Number</span>
                      <span className="font-semibold text-slate-900 tabular-nums">{selectedApp.phone}</span>
                    </div>
                    {selectedApp.alt_phone && (
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Alt Phone</span>
                        <span className="font-semibold text-slate-900 tabular-nums">{selectedApp.alt_phone}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Business Info */}
                <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-slate-200/80 space-y-3">
                  <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2">
                    <Building className="w-4 h-4 text-[#059669]" />
                    <span>Business Information</span>
                  </h3>
                  <div className="text-xs space-y-2">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Store Name</span>
                      <span className="font-semibold text-slate-900">{selectedApp.business_name}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Category</span>
                      <span className="font-semibold text-slate-900">{selectedApp.business_category}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">PAN / VAT</span>
                      <span className="font-semibold text-slate-900 tabular-nums">{selectedApp.pan_vat_number || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Registration #</span>
                      <span className="font-semibold text-slate-900 tabular-nums">{selectedApp.registration_number || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {/* Physical Location */}
                <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-slate-200/80 space-y-3">
                  <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#059669]" />
                    <span>Store Location</span>
                  </h3>
                  <div className="text-xs space-y-2">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Province</span>
                      <span className="font-semibold text-slate-900">{selectedApp.province || 'Bagmati'}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">District</span>
                      <span className="font-semibold text-slate-900">{selectedApp.district}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Municipality / Ward</span>
                      <span className="font-semibold text-slate-900">
                        {selectedApp.municipality} {selectedApp.ward_number ? `Ward ${selectedApp.ward_number}` : ''}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Complete Address</span>
                      <span className="font-semibold text-slate-900 text-right max-w-[200px]">
                        {selectedApp.complete_address}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Submitted Documents & Logo */}
                <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-slate-200/80 space-y-3">
                  <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#059669]" />
                    <span>Documents &amp; Assets</span>
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Store Logo</span>
                      {selectedApp.logo_url ? (
                        <a
                          href={selectedApp.logo_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#059669] hover:underline flex items-center gap-1 font-semibold"
                        >
                          <span>View Logo</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400">Not provided</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">PAN / VAT Certificate</span>
                      {selectedApp.pan_vat_doc_url ? (
                        <a
                          href={selectedApp.pan_vat_doc_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#059669] hover:underline flex items-center gap-1 font-semibold"
                        >
                          <span>View Document</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400">Not uploaded</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Company Registration</span>
                      {selectedApp.registration_doc_url ? (
                        <a
                          href={selectedApp.registration_doc_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#059669] hover:underline flex items-center gap-1 font-semibold"
                        >
                          <span>View Document</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400">Not uploaded</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Internal Notes Section */}
              <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-slate-200/80 space-y-3">
                <h3 className="text-xs font-bold text-slate-700">
                  Internal Review Notes
                </h3>
                {selectedApp.admin_notes && (
                  <pre className="text-xs text-slate-700 font-sans whitespace-pre-wrap bg-white p-3 rounded-xl border border-slate-200">
                    {selectedApp.admin_notes}
                  </pre>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={internalNote}
                    onChange={(e) => setInternalNote(e.target.value)}
                    placeholder="Add an internal note or observation for this application..."
                    className="flex-1 h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
                  />
                  <button
                    type="button"
                    onClick={handleAddNote}
                    disabled={actionLoading || !internalNote.trim()}
                    className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
                  >
                    Save Note
                  </button>
                </div>
              </div>

              {/* Audit History Timeline */}
              {selectedApp.audit_logs && selectedApp.audit_logs.length > 0 && (
                <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-slate-200/80 space-y-3">
                  <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2">
                    <History className="w-4 h-4 text-[#059669]" />
                    <span>Application Audit Trail</span>
                  </h3>
                  <div className="space-y-2">
                    {selectedApp.audit_logs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3 rounded-xl bg-white border border-slate-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                      >
                        <div>
                          <span className="font-bold text-[#059669] font-mono mr-2">{log.action}</span>
                          <span className="text-slate-700">{log.notes}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 shrink-0 tabular-nums">
                          by <span className="font-semibold text-slate-700">{log.actor_name}</span> at{' '}
                          {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {rejectionModalOpen && selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs select-none">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Reject Seller Application</h3>
                <p className="text-xs text-slate-500">{selectedApp.business_name} ({selectedApp.application_number})</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Rejection Reason (will be emailed to applicant) <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                required
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Explain clearly why this application is rejected (e.g. invalid PAN document, store category not supported, etc.)..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectionModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading || !rejectionReason.trim()}
                onClick={handleReject}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Additional Info Request Modal */}
      {requestInfoModalOpen && selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs select-none">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Request Additional Information</h3>
                <p className="text-xs text-slate-500">{selectedApp.business_name} ({selectedApp.application_number})</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Information or Documents Required <span className="text-amber-500">*</span>
              </label>
              <textarea
                rows={4}
                required
                value={additionalInfoText}
                onChange={(e) => setAdditionalInfoText(e.target.value)}
                placeholder="Specify the additional files or clarifications the applicant must provide..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRequestInfoModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading || !additionalInfoText.trim()}
                onClick={handleRequestInfo}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
