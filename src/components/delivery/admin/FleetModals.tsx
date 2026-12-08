import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  FileText,
  MapPin,
  ShieldCheck,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { deliveryService } from '../../../services';
import {
  FleetAssignment,
  FleetRider,
  RiderApplicationItem,
  RiderDocumentItem,
  RiderEarningRecord,
} from '../../../types';
import { ConfirmDialog } from '../../common/ConfirmDialog';

interface ProtectedDocPreviewButtonProps {
  doc: RiderDocumentItem;
  onVerified?: () => void;
  canVerify?: boolean;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export function ProtectedDocCard({
  doc,
  onVerified,
  canVerify = false,
  onError,
  onSuccess,
}: ProtectedDocPreviewButtonProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleOpen = async () => {
    setLoadingDoc(true);
    try {
      const blobUrl = await deliveryService.fetchProtectedBlobUrl(doc.protected_url);
      setPreviewUrl(blobUrl);
    } catch (err: any) {
      onError(err?.message || 'Unable to load protected document');
    } finally {
      setLoadingDoc(false);
    }
  };

  const handleVerify = async (statusVal: 'VERIFIED' | 'REJECTED') => {
    setVerifying(true);
    try {
      await deliveryService.verifyRiderDocument(doc.id, statusVal);
      onSuccess(`Document marked ${statusVal}`);
      onVerified?.();
    } catch (err: any) {
      onError(err?.message || 'Failed updating document status');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-sky-700 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate">{doc.document_type.replace(/_/g, ' ')}</p>
            <p className="text-[11px] text-slate-500 truncate">{doc.document_number || doc.original_filename || 'Protected KYC File'}</p>
          </div>
        </div>
        <span
          className={`text-[10px] font-extrabold px-2 py-0.5 rounded shrink-0 ${
            doc.verification_status === 'VERIFIED'
              ? 'bg-emerald-50 text-[#059669] border border-emerald-200'
              : doc.verification_status === 'REJECTED'
              ? 'bg-rose-50 text-rose-600 border border-rose-200'
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}
        >
          {doc.verification_status}
        </span>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={handleOpen}
          disabled={loadingDoc}
          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-100 text-xs font-bold text-sky-700 flex items-center gap-1 cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{loadingDoc ? 'Decrypting...' : previewUrl ? 'Reload' : 'View Document'}</span>
        </button>

        {canVerify && (
          <>
            <button
              type="button"
              disabled={verifying || doc.verification_status === 'VERIFIED'}
              onClick={() => handleVerify('VERIFIED')}
              className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
            >
              Verify
            </button>
            <button
              type="button"
              disabled={verifying || doc.verification_status === 'REJECTED'}
              onClick={() => handleVerify('REJECTED')}
              className="px-2.5 py-1 rounded-lg bg-rose-700 hover:bg-rose-600 disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
            >
              Reject Doc
            </button>
          </>
        )}
      </div>

      {previewUrl && (
        <div className="mt-2 rounded-lg overflow-hidden border border-slate-200/80 bg-black/40">
          {doc.mime_type?.includes('pdf') ? (
            <iframe src={previewUrl} title={doc.document_type} className="w-full h-56" />
          ) : (
            <img src={previewUrl} alt={doc.document_type} className="max-h-56 w-auto mx-auto object-contain" />
          )}
        </div>
      )}
    </div>
  );
}

interface RiderProfileModalProps {
  riderId: string | null;
  onClose: () => void;
  onUpdated: () => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  formatPrice: (n: number) => string;
}

export function RiderProfileModal({ riderId, onClose, onUpdated, showToast, formatPrice }: RiderProfileModalProps) {
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<{
    rider: FleetRider;
    performance: { total_assigned: number; completed_deliveries: number; failed_deliveries: number; completion_rate: number };
    active_assignments: FleetAssignment[];
    delivery_history: FleetAssignment[];
    earnings_history: RiderEarningRecord[];
  } | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ action: 'approve' | 'suspend' | 'activate' | 'deactivate'; label: string } | null>(null);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchDetail = async () => {
    if (!riderId) return;
    setLoading(true);
    try {
      const res = await deliveryService.getAdminRiderDetail(riderId);
      setDetail(res);
    } catch (err: any) {
      showToast(err?.message || 'Failed loading rider profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [riderId]);

  if (!riderId) return null;

  const handleAction = async () => {
    if (!confirmAction) return;
    setSubmitting(true);
    try {
      await deliveryService.performRiderAction(riderId, confirmAction.action, reason);
      showToast(`Rider ${confirmAction.action} completed`, 'success');
      setConfirmAction(null);
      setReason('');
      await fetchDetail();
      onUpdated();
    } catch (err: any) {
      showToast(err?.message || 'Action failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200/80">
          <div>
            <span className="text-xs tabular-nums text-sky-700">{detail?.rider.rider_code || 'Loading...'}</span>
            <h3 className="text-xl font-extrabold text-slate-900">{detail?.rider.full_name || 'Rider Profile'}</h3>
            {detail && (
              <p className="text-xs text-slate-500 mt-0.5">
                {detail.rider.phone} · {detail.rider.email} · {detail.rider.address}
              </p>
            )}
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-100 text-slate-700 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {loading && !detail ? (
          <div className="py-12 text-center text-slate-500 text-sm">Loading rider profile & history...</div>
        ) : detail ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                <p className="text-[11px] text-slate-500">Account / Verification</p>
                <p className="text-sm font-extrabold text-[#059669] mt-0.5">
                  {detail.rider.account_status} · {detail.rider.verification_status}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                <p className="text-[11px] text-slate-500">Vehicle</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {detail.rider.vehicle_type} ({detail.rider.vehicle_number})
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                <p className="text-[11px] text-slate-500">Performance</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {detail.performance.completed_deliveries} Done · {detail.performance.failed_deliveries} Failed ({detail.performance.completion_rate}%)
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                <p className="text-[11px] text-slate-500">Earnings / Pending COD</p>
                <p className="text-sm font-bold text-[#059669] mt-0.5">
                  {formatPrice(detail.rider.total_earnings || 0)} · COD {formatPrice(detail.rider.pending_cod_amount || 0)}
                </p>
              </div>
            </div>

            {/* Admin Actions */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {detail.rider.account_status !== 'ACTIVE' || detail.rider.verification_status !== 'APPROVED' ? (
                <button
                  type="button"
                  onClick={() => setConfirmAction({ action: 'activate', label: 'Activate / Approve Rider Account' })}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                >
                  Activate Account
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmAction({ action: 'suspend', label: 'Suspend Rider Account' })}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                >
                  Suspend Rider
                </button>
              )}
              {detail.rider.current_lat && detail.rider.current_lng && (
                <span className="text-xs tabular-nums text-sky-700 bg-sky-50 border border-sky-200 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  GPS: {Number(detail.rider.current_lat).toFixed(5)}, {Number(detail.rider.current_lng).toFixed(5)}
                </span>
              )}
            </div>

            {/* Protected Documents */}
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#059669]" />
                <span>Verified KYC & Vehicle Documents (Authorized Access Only)</span>
              </h4>
              {detail.rider.documents && detail.rider.documents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {detail.rider.documents.map((doc) => (
                    <ProtectedDocCard
                      key={doc.id}
                      doc={doc}
                      canVerify
                      onVerified={fetchDetail}
                      onError={(m) => showToast(m, 'error')}
                      onSuccess={(m) => showToast(m, 'success')}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No KYC documents attached.</p>
              )}
            </div>

            {/* Delivery History */}
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-slate-500">
                Recent Delivery Assignments ({Array.isArray(detail.delivery_history) ? detail.delivery_history.length : 0})
              </h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {(Array.isArray(detail.delivery_history) ? detail.delivery_history : []).map((asg) => (
                  <div key={asg.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 flex items-center justify-between text-xs gap-3">
                    <div>
                      <span className="font-bold text-slate-900">{asg.assignment_number}</span>
                      <span className="text-slate-500 ml-2">({asg.order_number})</span>
                      <p className="text-slate-500 mt-0.5">{asg.pickup_store_name} → {asg.dropoff_address}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-sky-700 font-bold shrink-0">
                      {asg.status}
                    </span>
                  </div>
                ))}
                {(!Array.isArray(detail.delivery_history) || detail.delivery_history.length === 0) && (
                  <p className="text-xs text-slate-500">No delivery history yet.</p>
                )}
              </div>
            </div>
          </>
        ) : null}

        {confirmAction && (
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3">
            <p className="text-sm font-bold text-slate-900">{confirmAction.label}</p>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Optional reason / administrative note..."
              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900"
            />
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setConfirmAction(null)} className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer">
                Cancel
              </button>
              <button type="button" disabled={submitting} onClick={handleAction} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-xs font-bold text-white cursor-pointer">
                {submitting ? 'Saving...' : 'Confirm'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface ApplicationReviewModalProps {
  applicationId: string | null;
  onClose: () => void;
  onReviewed: () => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export function ApplicationReviewModal({ applicationId, onClose, onReviewed, showToast }: ApplicationReviewModalProps) {
  const [app, setApp] = useState<RiderApplicationItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [rejectMode, setRejectMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activationUrl, setActivationUrl] = useState('');

  const loadApp = async () => {
    if (!applicationId) return;
    setLoading(true);
    try {
      const res = await deliveryService.getAdminApplicationDetail(applicationId);
      setApp(res);
    } catch (err: any) {
      showToast(err?.message || 'Failed loading application', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setActivationUrl('');
    setRejectMode(false);
    setRejectReason('');
    loadApp();
  }, [applicationId]);

  if (!applicationId) return null;

  const handleApprove = async () => {
    setSubmitting(true);
    try {
      const res = await deliveryService.approveApplication(applicationId, notes);
      showToast(res.message || 'Application approved', 'success');
      if (res.activation_url) setActivationUrl(res.activation_url);
      await loadApp();
      onReviewed();
    } catch (err: any) {
      showToast(err?.message || 'Approval failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      showToast('Please enter a mandatory rejection reason', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await deliveryService.rejectApplication(applicationId, rejectReason);
      showToast('Application rejected', 'info');
      await loadApp();
      onReviewed();
    } catch (err: any) {
      showToast(err?.message || 'Rejection failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5 shadow-2xl"
      >
        <div className="flex items-start justify-between pb-3 border-b border-slate-200/80">
          <div>
            <span className="text-xs tabular-nums text-sky-700">{app?.application_number || 'Application'}</span>
            <h3 className="text-xl font-extrabold text-slate-900">{app?.full_name || 'Rider Application Review'}</h3>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-100 text-slate-700 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {loading && !app ? (
          <p className="py-10 text-center text-slate-500 text-sm">Loading application...</p>
        ) : app ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1">
                <p className="text-slate-500">Contact & Address</p>
                <p className="text-slate-900 font-bold">{app.email}</p>
                <p className="text-slate-700">{app.phone} · {app.address}, {app.district}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1">
                <p className="text-slate-500">Vehicle & License</p>
                <p className="text-slate-900 font-bold">{app.vehicle_type} · {app.vehicle_number}</p>
                <p className="text-slate-700">License: {app.license_number} {app.national_id_number ? `· NID: ${app.national_id_number}` : ''}</p>
              </div>
            </div>

            {activationUrl && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-1">
                <p className="font-bold">Activation Invitation Link Generated (Dev Preview):</p>
                <p className="tabular-nums break-all select-all text-[#059669]">{activationUrl}</p>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-slate-500">Submitted KYC Documents</h4>
              {app.documents && app.documents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {app.documents.map((doc) => (
                    <ProtectedDocCard
                      key={doc.id}
                      doc={doc}
                      canVerify
                      onVerified={loadApp}
                      onError={(m) => showToast(m, 'error')}
                      onSuccess={(m) => showToast(m, 'success')}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No files attached with this application.</p>
              )}
            </div>

            {['PENDING', 'UNDER_REVIEW'].includes(app.status) && (
              <div className="pt-3 border-t border-slate-200/80 space-y-3">
                {!rejectMode ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Optional approval notes..."
                      className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setRejectMode(true)}
                        className="px-4 py-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold cursor-pointer"
                      >
                        Reject Application
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleApprove}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{submitting ? 'Approving...' : 'Approve & Send Activation Invite'}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <textarea
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Mandatory rejection reason (e.g., blurry driving license)..."
                      rows={3}
                      className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-rose-200 text-xs text-slate-900"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button type="button" onClick={() => setRejectMode(false)} className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer">
                        Back
                      </button>
                      <button type="button" disabled={submitting} onClick={handleReject} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer">
                        {submitting ? 'Submitting...' : 'Confirm Rejection'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}

interface AssignmentDetailModalProps {
  assignmentId: string | null;
  onClose: () => void;
  onUpdated: () => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  formatPrice: (n: number) => string;
}

export function AssignmentDetailModal({
  assignmentId,
  onClose,
  onUpdated,
  showToast,
  formatPrice,
}: AssignmentDetailModalProps) {
  const [data, setData] = useState<{ assignment: FleetAssignment; eligible_riders: FleetRider[] } | null>(null);
  const [selectedRiderId, setSelectedRiderId] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [proofBlob, setProofBlob] = useState<string | null>(null);

  const load = async () => {
    if (!assignmentId) return;
    try {
      const res = await deliveryService.getAdminAssignmentDetail(assignmentId);
      const eligible = Array.isArray(res?.eligible_riders) ? res.eligible_riders : [];
      setData(res ? { ...res, eligible_riders: eligible } : null);
      if (eligible.length > 0 && !selectedRiderId) {
        setSelectedRiderId(eligible[0].id);
      }
      if (res.assignment.proof?.photo_url) {
        deliveryService.fetchProtectedBlobUrl(res.assignment.proof.photo_url).then(setProofBlob).catch(() => {});
      }
    } catch (err: any) {
      showToast(err?.message || 'Failed loading assignment detail', 'error');
    }
  };

  useEffect(() => {
    setProofBlob(null);
    setCancelOpen(false);
    setCancelReason('');
    load();
  }, [assignmentId]);

  if (!assignmentId) return null;

  const asg = data?.assignment;
  const canModify = asg && !['DELIVERED', 'CANCELLED', 'RETURN_TO_VENDOR'].includes(asg.status);

  const handleAssignOrReassign = async () => {
    if (!asg || !selectedRiderId) return;
    setBusy(true);
    try {
      if (asg.agent_id) {
        await deliveryService.reassignRider(asg.id, selectedRiderId, 'Reassigned via Assignment Detail');
        showToast('Rider reassigned successfully', 'success');
      } else {
        await deliveryService.assignRider({ assignment_id: asg.id, rider_id: selectedRiderId });
        showToast('Rider assigned successfully', 'success');
      }
      await load();
      onUpdated();
    } catch (err: any) {
      showToast(err?.message || 'Assignment update failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    if (!asg || !cancelReason.trim()) {
      showToast('Cancellation reason is required', 'error');
      return;
    }
    setBusy(true);
    try {
      await deliveryService.cancelAssignment(asg.id, cancelReason);
      showToast('Delivery assignment cancelled', 'info');
      setCancelOpen(false);
      await load();
      onUpdated();
    } catch (err: any) {
      showToast(err?.message || 'Cancellation failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5 shadow-2xl"
      >
        <div className="flex items-start justify-between pb-3 border-b border-slate-200/80">
          <div>
            <span className="text-xs tabular-nums text-sky-700">{asg?.assignment_number || 'Assignment'}</span>
            <h3 className="text-lg font-extrabold text-slate-900">
              Order {asg?.order_number} · Sub-Order {asg?.sub_order_number}
            </h3>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl bg-slate-100 text-slate-700 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {asg && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1">
                <p className="text-slate-500">Pickup Store</p>
                <p className="font-bold text-slate-900">{asg.pickup_store_name}</p>
                <p className="text-slate-700">{asg.pickup_address || 'Address not set'}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1">
                <p className="text-slate-500">Customer Dropoff</p>
                <p className="font-bold text-slate-900">{asg.recipient_name} · {asg.recipient_phone}</p>
                <p className="text-slate-700">{asg.dropoff_address}</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs flex flex-wrap items-center justify-between gap-2">
              <span>Status: <strong className="text-sky-700">{asg.status}</strong></span>
              <span>Value: <strong className="text-[#059669]">{formatPrice(Number(asg.order_value))}</strong> ({asg.payment_method})</span>
              <span>Current Rider: <strong className="text-slate-900">{asg.rider_name || 'Unassigned'}</strong></span>
            </div>

            {canModify && data && (
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-3">
                <label className="text-xs font-bold text-slate-700 block">
                  {asg.agent_id ? 'Reassign Rider (sorted by live distance & capacity)' : 'Select Rider to Assign'}
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={selectedRiderId}
                    onChange={(e) => setSelectedRiderId(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900"
                  >
                    {data.eligible_riders.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.full_name} ({r.rider_code}) · {r.is_online ? r.availability_status : 'OFFLINE'} · Load {r.active_count}/{r.max_active_assignments}
                        {r.distance_km !== null && r.distance_km !== undefined ? ` · ${r.distance_km} km away` : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={busy || !selectedRiderId}
                    onClick={handleAssignOrReassign}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                  >
                    {asg.agent_id ? 'Reassign Rider' : 'Assign Rider'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCancelOpen((v) => !v)}
                    className="px-3 py-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold cursor-pointer"
                  >
                    Cancel Assignment
                  </button>
                </div>
                {cancelOpen && (
                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Mandatory cancellation reason..."
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-rose-200 text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleCancel}
                      className="px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Confirm Cancel
                    </button>
                  </div>
                )}
              </div>
            )}

            {asg.proof && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-2">
                <p className="font-bold text-[#059669]">
                  Delivery Proof Recorded · OTP Verified: {asg.proof.verified_by_otp ? 'YES' : 'NO'} · Recipient: {asg.proof.recipient_name}
                </p>
                {proofBlob && <img src={proofBlob} alt="Delivery Proof" className="max-h-48 rounded-lg border border-slate-200/80" />}
              </div>
            )}

            {/* Status History Timeline */}
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-slate-500">Assignment Audit Timeline</h4>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {(asg.status_history || []).map((h) => (
                  <div key={h.id} className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs flex justify-between gap-2">
                    <div>
                      <span className="font-bold text-sky-700">{h.previous_status} → {h.new_status}</span>
                      <p className="text-slate-500">{h.remarks}</p>
                    </div>
                    <span className="text-[11px] text-slate-500 shrink-0">{new Date(h.created_at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
