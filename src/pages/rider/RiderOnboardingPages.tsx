import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bike,
  CheckCircle2,
  FileUp,
  KeyRound,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context';
import { deliveryService } from '../../services';

export function RiderApplyPage() {
  const { showToast } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('Kathmandu');
  const [vehicleType, setVehicleType] = useState('ELECTRIC_SCOOTER');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [nationalIdNumber, setNationalIdNumber] = useState('');

  const [identityDoc, setIdentityDoc] = useState<File | null>(null);
  const [licenseDoc, setLicenseDoc] = useState<File | null>(null);
  const [vehicleDoc, setVehicleDoc] = useState<File | null>(null);
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('full_name', fullName.trim());
      fd.append('email', email.trim());
      fd.append('phone', phone.trim());
      fd.append('address', address.trim());
      fd.append('district', district.trim());
      fd.append('vehicle_type', vehicleType);
      fd.append('vehicle_number', vehicleNumber.trim());
      fd.append('license_number', licenseNumber.trim());
      fd.append('national_id_number', nationalIdNumber.trim());
      if (identityDoc) fd.append('identity_document', identityDoc);
      if (licenseDoc) fd.append('driving_license', licenseDoc);
      if (vehicleDoc) fd.append('vehicle_registration', vehicleDoc);
      if (profilePhoto) fd.append('profile_photo', profilePhoto);

      const res = await deliveryService.submitRiderApplication(fd);
      setSubmittedRef(res.application_number);
      showToast('Rider application submitted successfully', 'success');
    } catch (err: any) {
      const msg = err?.message || 'Unable to submit rider application';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/rider" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Rider Sign In</span>
          </Link>
          <Link to="/rider/track" className="text-xs font-bold text-sky-700 hover:text-sky-300">
            Track Application →
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#059669]/20 text-[#059669] border border-emerald-500/30 flex items-center justify-center">
              <Bike className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Apply as an OyoPasal Delivery Rider</h1>
              <p className="text-xs text-slate-500">
                Submit your KYC & vehicle documents. Access is granted after Fleet Operations verification.
              </p>
            </div>
          </div>

          {submittedRef ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3 text-center">
              <CheckCircle2 className="w-10 h-10 text-[#059669] mx-auto" />
              <h2 className="text-lg font-extrabold text-slate-900">Application Submitted!</h2>
              <p className="text-xs text-slate-700">
                Your application reference number is{' '}
                <strong className="tabular-nums text-[#059669] select-all">{submittedRef}</strong>.
              </p>
              <p className="text-xs text-slate-500">
                Once an administrator verifies your documents and approves your application, you will receive a one-time activation link by email.
              </p>
              <Link
                to={`/rider/track?app=${encodeURIComponent(submittedRef)}&email=${encodeURIComponent(email)}`}
                className="inline-block px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
              >
                Track Application Status
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                  <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Dedicated Rider Email *</label>
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mobile Number *</label>
                  <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98XXXXXXXX" className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">District *</label>
                  <input required value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900" />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Residential Address *</label>
                <input required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, Ward, Municipality" className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Vehicle Type *</label>
                  <select value={vehicleType} onChange={(e) => setVehicleType(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900">
                    <option value="ELECTRIC_SCOOTER">Electric Scooter</option>
                    <option value="MOTORCYCLE">Motorcycle</option>
                    <option value="BICYCLE">Bicycle / E-Bike</option>
                    <option value="VAN">Delivery Van</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Vehicle Registration Number *</label>
                  <input required value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} placeholder="BA 2 PA 4921" className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Driving License Number *</label>
                  <input required value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Citizenship / National ID Number</label>
                  <input value={nationalIdNumber} onChange={(e) => setNationalIdNumber(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900" />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-3">
                <p className="font-bold text-[#059669] flex items-center gap-1.5">
                  <FileUp className="w-4 h-4" />
                  <span>Protected KYC & Vehicle Documents</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-slate-500 block mb-1">Identity Document (Citizenship/NID)</span>
                    <input type="file" accept="image/*,.pdf" onChange={(e) => setIdentityDoc(e.target.files?.[0] || null)} className="text-[11px] text-slate-700" />
                  </label>
                  <label className="block">
                    <span className="text-slate-500 block mb-1">Driving License</span>
                    <input type="file" accept="image/*,.pdf" onChange={(e) => setLicenseDoc(e.target.files?.[0] || null)} className="text-[11px] text-slate-700" />
                  </label>
                  <label className="block">
                    <span className="text-slate-500 block mb-1">Vehicle Registration (Bluebook)</span>
                    <input type="file" accept="image/*,.pdf" onChange={(e) => setVehicleDoc(e.target.files?.[0] || null)} className="text-[11px] text-slate-700" />
                  </label>
                  <label className="block">
                    <span className="text-slate-500 block mb-1">Profile Photograph</span>
                    <input type="file" accept="image/*" onChange={(e) => setProfilePhoto(e.target.files?.[0] || null)} className="text-[11px] text-slate-700" />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#059669] hover:bg-emerald-500 text-white font-bold text-sm cursor-pointer"
              >
                {submitting ? 'Submitting Application...' : 'Submit Rider Onboarding Application'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function RiderTrackApplicationPage() {
  const [searchParams] = useSearchParams();
  const [appNumber, setAppNumber] = useState(searchParams.get('app') || '');
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await deliveryService.trackRiderApplication(appNumber, email);
      setResult(res.data);
    } catch (err: any) {
      setResult(null);
      setError(err?.message || 'Application not found');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 py-10 px-4">
      <div className="max-w-lg mx-auto space-y-6">
        <Link to="/rider" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Rider Portal</span>
        </Link>
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-5">
          <div className="flex items-center gap-3">
            <Search className="w-6 h-6 text-sky-700" />
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">Track Rider Application</h1>
              <p className="text-xs text-slate-500">Check KYC verification & onboarding approval progress.</p>
            </div>
          </div>

          <form onSubmit={handleTrack} className="space-y-3 text-xs">
            <input
              required
              value={appNumber}
              onChange={(e) => setAppNumber(e.target.value)}
              placeholder="Application Number (e.g. RDR-APP-2026-XXXXXX)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900"
            />
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Registered Email Address"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900"
            />
            <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold cursor-pointer">
              {loading ? 'Checking...' : 'Check Status'}
            </button>
          </form>

          {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}
          {result && (
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-1.5 text-xs">
              <p className="font-bold text-slate-900">{result.full_name} ({result.application_number})</p>
              <p className="text-slate-500">Vehicle: {result.vehicle_type} · {result.vehicle_number}</p>
              <p className="text-[#059669] font-extrabold">Status: {result.status}</p>
              {result.rejection_reason && <p className="text-rose-600">Reason: {result.rejection_reason}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function RiderActivationPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useApp();
  const token = searchParams.get('token') || '';

  const [verifying, setVerifying] = useState(true);
  const [info, setInfo] = useState<any>(null);
  const [verifyError, setVerifyError] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setVerifyError('Missing activation token.');
      setVerifying(false);
      return;
    }
    deliveryService
      .verifyActivationToken(token)
      .then((res) => setInfo(res.data))
      .catch((err) => setVerifyError(err?.message || 'Invalid or expired activation link'))
      .finally(() => setVerifying(false));
  }, [token]);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await deliveryService.activateRiderAccount({
        token,
        password,
        confirm_password: confirmPassword,
      });
      showToast(`Account ${res.rider_code} activated! Please sign in.`, 'success');
      navigate('/rider');
    } catch (err: any) {
      showToast(err?.message || 'Activation failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 py-12 px-4">
      <div className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-600/20 text-[#059669] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-slate-900">Activate Rider Account</h1>
            <p className="text-xs text-slate-500">Set your secure password to enter the Rider Portal.</p>
          </div>
        </div>

        {verifying ? (
          <p className="text-xs text-slate-500 py-6 text-center">Verifying secure invitation token...</p>
        ) : verifyError ? (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">{verifyError}</div>
        ) : info ? (
          <form onSubmit={handleActivate} className="space-y-4 text-xs">
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-1">
              <p className="font-bold text-slate-900">{info.full_name}</p>
              <p className="text-slate-500">{info.email} · {info.vehicle_type} ({info.vehicle_number})</p>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Create Password (min 8 characters)</label>
              <input
                required
                minLength={8}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Confirm Password</label>
              <input
                required
                minLength={8}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#059669] hover:bg-emerald-500 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>{submitting ? 'Activating...' : 'Activate & Sign In'}</span>
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
