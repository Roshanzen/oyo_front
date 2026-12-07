import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context';
import { authService, vendorService, sellerOnboardingService } from '../../services';
import { Vendor } from '../../types';
import {
  X,
  Store,
  Zap,
  Percent,
  Truck,
  CheckCircle2,
  Building,
  User,
  Phone,
  Mail,
  MapPin,
  Lock,
  FileText,
  ArrowRight,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function BecomeSellerModal() {
  const navigate = useNavigate();
  const { becomeSellerModalOpen, setBecomeSellerModalOpen, showToast, t, user } = useApp();

  const [storeName, setStoreName] = useState('');
  const [category, setCategory] = useState('Grocery & Staples');
  const [city, setCity] = useState('Kathmandu');
  const [area, setArea] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Prefill customer credentials if logged in
  useEffect(() => {
    if (user && becomeSellerModalOpen) {
      if (!contactPerson) {
        setContactPerson(user.full_name || `${user.first_name || ''} ${user.last_name || ''}`.trim() || '');
      }
      if (!email && user.email) {
        setEmail(user.email ?? '');
      }
      if (!phone && (user.phone || (user as any).phone_number)) {
        setPhone(user.phone || (user as any).phone_number || '');
      }
    }
  }, [user, becomeSellerModalOpen]);
  const [dailyOrders, setDailyOrders] = useState('20-50');
  const [password, setPassword] = useState('');
  const [panVatNumber, setPanVatNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<{ success: boolean; message: string; vendor?: Vendor } | null>(null);

  const handleClose = () => {
    setBecomeSellerModalOpen(false);
    // Reset state after close
    setTimeout(() => {
      setSubmittedData(null);
    }, 300);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUsername = username.trim().toLowerCase();
    if (!storeName.trim() || !contactPerson.trim() || !phone.trim() || !area.trim()) {
      showToast('Please fill in all required store and contact fields.', 'error');
      return;
    }
    if (!cleanUsername || !/^[a-zA-Z0-9_.-]{3,30}$/.test(cleanUsername)) {
      showToast('Please choose a valid store username (3-30 characters: letters, numbers, ., _, -).', 'error');
      return;
    }
    if (!password || password.length < 6) {
      showToast('Please enter a password of at least 6 characters for Seller Portal login.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const res = await sellerOnboardingService.submitApplication({
        full_name: contactPerson.trim(),
        username: cleanUsername,
        password,
        confirm_password: password,
        email: cleanEmail || undefined,
        phone: phone.trim(),
        business_name: storeName.trim(),
        business_category: category,
        province: 'Bagmati Province',
        district: city,
        municipality: city,
        complete_address: `${area.trim()}, ${city}`,
        pan_vat_number: panVatNumber.trim() || undefined,
        declaration_confirmed: true,
      });

      setSubmittedData({
        success: true,
        message: 'Application submitted successfully',
        vendor: { name: storeName.trim(), id: res.application_number } as any
      });
      showToast(`Seller application ${res.application_number} submitted successfully!`, 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit application';
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {becomeSellerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto select-none">
          {/* Backdrop with Fade */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs cursor-pointer"
          />

          {/* Modal Container with Spring Scale */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 sm:p-8 z-10 my-8 max-h-[90vh] overflow-y-auto"
          >
        
        {/* Close Button */}
        <button
          onClick={handleClose}
          aria-label="Close dialog"
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!submittedData ? (
          <div>
            {/* Modal Header */}
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shadow-xs">
                <Store className="w-5 h-5 text-emerald-700" />
              </div>
              <div>
                <span className="text-xs font-bold text-emerald-700">
                  {t('become.partnerWith')}
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display">
                  {t('become.title')}
                </h2>
              </div>
            </div>

            <p className="text-sm text-slate-500 mb-6">
              {t('become.subtitle')}
            </p>

            {/* Value Proposition Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-left">
                <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-900 mb-1">
                  <Zap className="w-4 h-4 text-emerald-600" />
                  <span>{t('become.feat1Title')}</span>
                </div>
                <p className="text-xs text-emerald-800 leading-snug">
                  {t('become.feat1Desc')}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100 text-left">
                <div className="flex items-center gap-1.5 text-sm font-bold text-amber-900 mb-1">
                  <Percent className="w-4 h-4 text-amber-600" />
                  <span>{t('become.feat2Title')}</span>
                </div>
                <p className="text-xs text-amber-800 leading-snug">
                  {t('become.feat2Desc')}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-100 text-left">
                <div className="flex items-center gap-1.5 text-sm font-bold text-teal-900 mb-1">
                  <Truck className="w-4 h-4 text-teal-600" />
                  <span>{t('become.feat3Title')}</span>
                </div>
                <p className="text-xs text-teal-800 leading-snug">
                  {t('become.feat3Desc')}
                </p>
              </div>
            </div>

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-slate-700 block mb-1">
                    {t('become.storeName')}
                  </label>
                  <div className="relative">
                    <Building className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={storeName ?? ''}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="e.g. Kathmandu Fresh Bakes"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-700 block mb-1">
                    {t('become.storeCategory')}
                  </label>
                  <select
                    value={category ?? 'Grocery & Staples'}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none cursor-pointer"
                  >
                    <option value="Grocery & Staples">Grocery & Staples</option>
                    <option value="Fruits & Vegetables">Fruits & Vegetables / Organics</option>
                    <option value="Dairy & Bakery">Dairy & Fresh Bakery</option>
                    <option value="Snacks & Beverages">Snacks & Beverages</option>
                    <option value="Meat & Poultry">Meat & Poultry</option>
                    <option value="Personal Care & Health">Personal Care & Wellness</option>
                    <option value="Specialty Mart">General Supermarket / Specialty Mart</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-slate-700 block mb-1">
                    {t('become.city')}
                  </label>
                  <select
                    value={city ?? 'Kathmandu'}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none cursor-pointer"
                  >
                    <option value="Kathmandu">Kathmandu</option>
                    <option value="Lalitpur">Lalitpur</option>
                    <option value="Bhaktapur">Bhaktapur</option>
                    <option value="Pokhara">Pokhara</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-700 block mb-1">
                    {t('become.area')}
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={area ?? ''}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="e.g. New Baneshwor, Ward 10"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-slate-700 block mb-1">
                    {t('become.owner')}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={contactPerson ?? ''}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="e.g. Ramesh Shrestha"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-700 block mb-1">
                    {t('become.phone')}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      required
                      value={phone ?? ''}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +977 9841234567"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-slate-700 block mb-1">
                    Store Login Username <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      value={username ?? ''}
                      onChange={(e) => setUsername(e.target.value.replace(/\s+/g, '').toLowerCase())}
                      placeholder="e.g. himalayan_mart"
                      className="w-full pl-9 pr-3 py-2.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-700 block mb-1">
                    Password (for Seller Portal) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={password ?? ''}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-bold text-slate-700 block mb-1">
                    {t('become.email')} (Optional)
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      value={email ?? ''}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Optional email"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-700 block mb-1">
                    {t('become.dailyOrders')}
                  </label>
                  <select
                    value={dailyOrders ?? '10-20'}
                    onChange={(e) => setDailyOrders(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none cursor-pointer"
                  >
                    <option value="10-20">10 - 20 orders / day</option>
                    <option value="20-50">20 - 50 orders / day</option>
                    <option value="50-100">50 - 100 orders / day</option>
                    <option value="100+">100+ orders / day</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-700 block mb-1">
                    PAN / VAT Number (Optional)
                  </label>
                  <div className="relative">
                    <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={panVatNumber ?? ''}
                      onChange={(e) => setPanVatNumber(e.target.value)}
                      placeholder="e.g. 601234567"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t('become.agreement')}</span>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-xs text-slate-600 text-center sm:text-left">
                    <span>Already have a seller account? </span>
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        navigate('/seller');
                      }}
                      className="text-emerald-600 hover:text-emerald-700 font-bold underline cursor-pointer transition-colors"
                    >
                      Login as a Seller →
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      {t('common.cancel')}
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-bold text-sm shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      <span>{submitting ? t('become.submitting') : t('become.submit')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        ) : (
          /* Confirmation Success View */
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-8 h-8 stroke-2.5" />
            </div>

            <div>
              <span className="text-xs font-bold text-emerald-700">
                {t('become.successBadge')}
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 font-display mt-1">
                {t('become.successTitle')}
              </h2>
              <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-800 text-xs font-bold">
                <span>Status: Awaiting Admin Approval in /admin</span>
              </div>
              <p className="text-sm text-slate-500 max-w-md mx-auto mt-2">
                Your store <strong>"{submittedData.vendor?.name || storeName}"</strong> (<span className="font-mono font-bold text-emerald-700">@{username.trim().toLowerCase()}</span>) has been registered with status <span className="font-bold text-amber-600">PENDING</span>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 max-w-md mx-auto text-left text-sm space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-800">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>{t('become.nextSteps')}</span>
              </div>
              <ul className="space-y-1.5 text-slate-600 list-disc pl-4 text-xs">
                <li>An administrator will review and approve your store application in <span className="font-semibold">/admin</span>.</li>
                <li>Once approved, sign straight into <span className="font-semibold">/seller</span> using username <span className="font-mono font-bold">@{username.trim().toLowerCase()}</span> and your password — no email needed.</li>
                <li>Our team may contact <strong>{phone}</strong> if store verification is needed.</li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate(`/seller/track?app=${encodeURIComponent(submittedData.vendor?.id || '')}&id=${encodeURIComponent(username.trim().toLowerCase() || email.trim())}`);
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <span>Track Application Status</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-sm transition-colors cursor-pointer"
              >
                {t('become.backMarketplace')}
              </button>
            </div>
          </div>
        )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
