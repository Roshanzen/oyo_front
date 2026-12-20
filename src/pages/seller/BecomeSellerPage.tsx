import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building,
  CheckCircle2,
  ChevronDown,
  Crosshair,
  FileText,
  HelpCircle,
  Lock,
  Eye,
  EyeOff,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Upload,
  User,
  AlertCircle,
  Loader2,
  Check,
  X
} from 'lucide-react';
import { sellerOnboardingService, SellerApplicationPayload } from '../../services/sellerOnboardingService';
import { geocodingService } from '../../services/geocodingService';
import { useApp } from '../../context';
import { Coordinates } from '../../types';
import { LeafletLocationPicker } from '../../components/common/LeafletLocationPicker';
import { useNativeGeolocation } from '../../hooks/useNativeGeolocation';
import {
  NOMINATIM_DEBOUNCE_MS,
  NOMINATIM_MIN_QUERY_LENGTH,
  NominatimPlaceResult,
  formatNominatimSelection,
  searchNominatimPlaces,
} from '../../utils/nominatimSearch';
import {
  NEPAL_PROVINCES,
  getDistrictOptions,
  getMunicipalityOptions,
} from '../../utils/nepalLocations';

const STORE_CATEGORIES = [
  'Grocery & Daily Staples',
  'Fresh Produce & Vegetables',
  'Bakery & Dairy Products',
  'Organic & Local Farm Specialties',
  'Electronics & Mobile Accessories',
  'Fashion & Apparel',
  'Health & Personal Care',
  'Home, Kitchen & Living',
  'Books, Stationery & Crafts',
  'General Department Store',
];

export default function BecomeSellerPage() {
  const navigate = useNavigate();
  const { showToast, user } = useApp();

  // Form State
  // A. Applicant & Login Credentials
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState('');

  // Prefill verified customer account data if logged in
  useEffect(() => {
    if (user) {
      if (!fullName) {
        setFullName(user.full_name || `${user.first_name || ''} ${user.last_name || ''}`.trim() || '');
      }
      if (!email && user.email) {
        setEmail(user.email ?? '');
      }
      if (!phone && (user.phone || (user as any).phone_number)) {
        setPhone(user.phone || (user as any).phone_number || '');
      }
    }
  }, [user]);

  // B. Business Information
  const [businessName, setBusinessName] = useState('');
  const [businessCategory, setBusinessCategory] = useState(STORE_CATEGORIES[0]);
  const [businessDescription, setBusinessDescription] = useState('');
  const [businessContactPhone, setBusinessContactPhone] = useState('');
  const [businessContactEmail, setBusinessContactEmail] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [panVatNumber, setPanVatNumber] = useState('');

  // C. Store Location
  const [province, setProvince] = useState(NEPAL_PROVINCES[0]);
  const [district, setDistrict] = useState('Kathmandu');
  const [municipality, setMunicipality] = useState('Kathmandu Metropolitan');
  const [wardNumber, setWardNumber] = useState('');
  const [completeAddress, setCompleteAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [coords, setCoords] = useState<Coordinates>({ lat: 27.7172, lng: 85.324 });

  // Place Search & GPS State (Nominatim)
  const [locationSearch, setLocationSearch] = useState('');
  const [searchResults, setSearchResults] = useState<NominatimPlaceResult[]>([]);
  const [isSearchingPlace, setIsSearchingPlace] = useState(false);
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearchedPlace, setHasSearchedPlace] = useState(false);
  const skipNextPlaceSearchRef = useRef(false);
  const placeSearchContainerRef = useRef<HTMLDivElement | null>(null);
  const {
    detectLocation,
    locating: isDetectingGps,
    error: gpsError,
    clearError: clearGpsError,
  } = useNativeGeolocation();

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        placeSearchContainerRef.current &&
        !placeSearchContainerRef.current.contains(event.target as Node)
      ) {
        setSearchDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSearchDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    if (skipNextPlaceSearchRef.current) {
      skipNextPlaceSearchRef.current = false;
      return;
    }

    const trimmed = locationSearch.trim();
    if (trimmed.length < NOMINATIM_MIN_QUERY_LENGTH) {
      setSearchResults([]);
      setSearchError(null);
      setHasSearchedPlace(false);
      setIsSearchingPlace(false);
      setSearchDropdownOpen(false);
      return;
    }

    const controller = new AbortController();
    const timerId = window.setTimeout(async () => {
      setIsSearchingPlace(true);
      setSearchError(null);
      setSearchDropdownOpen(true);
      try {
        const results = await searchNominatimPlaces(trimmed, controller.signal);
        setSearchResults(results);
        setHasSearchedPlace(true);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setSearchResults([]);
        setHasSearchedPlace(true);
        setSearchError('Could not load place suggestions. Please try again or pin on the map.');
      } finally {
        if (!controller.signal.aborted) {
          setIsSearchingPlace(false);
        }
      }
    }, NOMINATIM_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timerId);
      controller.abort();
    };
  }, [locationSearch]);

  const handleMapPinChange = async (nextCoords: Coordinates) => {
    setCoords(nextCoords);
    try {
      const geo = await geocodingService.reverseGeocode(nextCoords.lat, nextCoords.lng);
      if (geo.district) {
        setDistrict((prev) => (prev === 'Kathmandu' || !prev.trim() ? geo.district : prev));
      }
      if (geo.city) {
        setMunicipality((prev) => (prev === 'Kathmandu Metropolitan' || !prev.trim() ? geo.city : prev));
      }
      if (geo.street || geo.area || geo.formattedAddress) {
        const line = [geo.street, geo.area].filter(Boolean).join(', ') || geo.formattedAddress;
        if (line && line !== 'Coordinates unavailable') {
          setCompleteAddress((prev) => (prev.trim() ? prev : line));
        }
      }
      if (geo.postalCode) {
        setPostalCode((prev) => (prev.trim() ? prev : geo.postalCode));
      }
    } catch {
      // Keep manual address fields untouched if reverse geocoding is offline
    }
  };

  const handleSelectSearchPlace = (place: NominatimPlaceResult) => {
    const parsed = formatNominatimSelection(place);
    skipNextPlaceSearchRef.current = true;
    setLocationSearch(place.display_name);
    setSearchDropdownOpen(false);
    setSearchError(null);
    clearGpsError();
    setCoords(parsed.coords);

    if (parsed.streetAddress) {
      setCompleteAddress((prev) => (prev.trim() ? prev : parsed.streetAddress));
    }
    if (parsed.district) {
      setDistrict((prev) => (prev === 'Kathmandu' || !prev.trim() ? parsed.district : prev));
    }
    if (parsed.municipality) {
      setMunicipality((prev) =>
        prev === 'Kathmandu Metropolitan' || !prev.trim() ? parsed.municipality : prev
      );
    }
    if (parsed.postalCode) {
      setPostalCode((prev) => (prev.trim() ? prev : parsed.postalCode));
    }
  };

  const handleUseCurrentGps = async () => {
    clearGpsError();
    setSearchDropdownOpen(false);
    try {
      const detected = await detectLocation();
      await handleMapPinChange(detected);
      showToast('Store GPS location updated from your current position.', 'success');
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not detect your GPS location. Please pin your store on the map.';
      showToast(msg, 'error');
    }
  };

  // D. Documents
  const [registrationDocUrl, setRegistrationDocUrl] = useState('');
  const [panVatDocUrl, setPanVatDocUrl] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [uploadingField, setUploadingField] = useState<'logo' | 'pan' | 'reg' | null>(null);

  const handleFileUpload = async (file: File | undefined, field: 'logo' | 'pan' | 'reg') => {
    if (!file) return;
    setUploadingField(field);
    try {
      const asset = await sellerOnboardingService.uploadOnboardingDocument(file, 'seller_application');
      if (field === 'logo') setLogoUrl(asset.url);
      else if (field === 'pan') setPanVatDocUrl(asset.url);
      else setRegistrationDocUrl(asset.url);
      showToast(`${file.name} uploaded successfully.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'File upload failed', 'error');
    } finally {
      setUploadingField(null);
    }
  };

  // E. Declaration
  const [declarationConfirmed, setDeclarationConfirmed] = useState(false);

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    application_number: string;
    business_name: string;
    email: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanEmail = email.trim().toLowerCase();
    // Validations
    if (!fullName.trim() || !phone.trim()) {
      setFormError('Please fill in your full name and mobile phone number.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Please enter a valid email address to use as your store login.');
      return;
    }
    if (!password || password.length < 6) {
      setFormError('Please choose a seller login password (minimum 6 characters).');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Password and Confirm Password do not match.');
      return;
    }
    if (!businessName.trim()) {
      setFormError('Please enter your store or business name.');
      return;
    }
    if (!completeAddress.trim()) {
      setFormError('Please enter your complete physical store address.');
      return;
    }
    if (!declarationConfirmed) {
      setFormError('You must confirm the application declaration before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const payload: SellerApplicationPayload = {
        full_name: fullName.trim(),
        password,
        confirm_password: confirmPassword,
        email: cleanEmail,
        phone: phone.trim(),
        alt_phone: altPhone.trim() || undefined,
        business_name: businessName.trim(),
        business_category: businessCategory,
        business_description: businessDescription.trim() || undefined,
        business_contact_phone: businessContactPhone.trim() || phone.trim(),
        business_contact_email: businessContactEmail.trim() || cleanEmail,
        registration_number: registrationNumber.trim() || undefined,
        pan_vat_number: panVatNumber.trim() || undefined,
        province,
        district: district.trim(),
        municipality: municipality.trim(),
        ward_number: wardNumber.trim() || undefined,
        complete_address: completeAddress.trim(),
        postal_code: postalCode.trim() || undefined,
        latitude: Number(coords.lat.toFixed(6)),
        longitude: Number(coords.lng.toFixed(6)),
        registration_doc_url: registrationDocUrl.trim() || undefined,
        pan_vat_doc_url: panVatDocUrl.trim() || undefined,
        logo_url: logoUrl.trim() || undefined,
        declaration_confirmed: true,
      };

      const res = await sellerOnboardingService.submitApplication(payload);
      setSubmittedResult({
        application_number: res.application_number,
        business_name: businessName.trim(),
        email: cleanEmail,
      });
      showToast('Seller application submitted successfully!', 'success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit application. Please check your inputs.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Confirmation Success Screen
  if (submittedResult) {
    return (
      <div className="min-h-[80vh] w-full bg-slate-50 text-slate-900 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="max-w-xl w-full bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-900/30">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Application Submitted
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">
              Application Under Review
            </h1>
            <p className="text-sm text-slate-600 mt-2">
              Thank you for applying to sell on OyoPasal! Our administration team will review your business credentials.
            </p>
          </div>

          {/* Reference Box */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Application Reference</span>
              <span className="tabular-nums text-base font-extrabold text-emerald-600">
                {submittedResult.application_number}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Store Name</span>
              <span className="font-semibold text-slate-800">{submittedResult.business_name}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Store Login Email</span>
              <span className="font-mono font-bold text-emerald-700">{submittedResult.email}</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 text-left flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              Once an OyoPasal administrator approves your application in the Admin Portal, your store activates immediately. You can log straight into <span className="font-bold">/seller</span> using your email (<span className="font-mono font-bold">{submittedResult.email}</span>) and password.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <Link
              to={`/seller/track?app=${encodeURIComponent(submittedResult.application_number)}&id=${encodeURIComponent(submittedResult.email)}`}
              className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors"
            >
              <span>Track Application Status</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/"
              className="w-full sm:w-auto py-3 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-colors text-center"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900 py-10 px-4 sm:px-6 lg:px-8 transition-colors overflow-visible">
      <div className="max-w-4xl mx-auto space-y-8 overflow-visible">
        {/* Navigation & Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Storefront</span>
          </Link>
          <div className="flex items-center gap-3 sm:gap-4 text-xs font-bold">
            <Link
              to="/seller"
              className="text-emerald-600 hover:underline inline-flex items-center gap-1"
            >
              <span>Already a seller? Login</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <span className="text-slate-300">·</span>
            <Link
              to="/seller/track"
              className="text-slate-600 hover:text-slate-900 inline-flex items-center gap-1"
            >
              <span>Track status</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Hero Section */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-900/30">
            <Store className="w-8 h-8" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Apply to Become an OyoPasal Partner Store
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
            Join Nepal's premier hyper-local commerce network. Reach thousands of local neighborhood customers with automated dispatch and instant settlements.
          </p>
        </div>

        {formError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs space-y-2">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <p className="font-semibold leading-relaxed">{formError}</p>
            </div>
            {formError.toLowerCase().includes('already') && (
              <div className="pt-1">
                <Link
                  to={`/seller/track?email=${encodeURIComponent(email.trim())}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors"
                >
                  <span>Track Application Status</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Application Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* SECTION A: Applicant Information */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">A. Store Login Credentials &amp; Applicant Details</h2>
                <p className="text-xs text-slate-500">Your email &amp; password will be used to sign into the Seller Portal</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName ?? ''}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Ramesh Shrestha"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Store Login Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email ?? ''}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. owner@yourstore.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
                <p className="text-[11px] text-slate-500 mt-1">Used directly as your login username for /seller.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Seller Login Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={password ?? ''}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Confirm Password <span className="text-rose-500">*</span>
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword ?? ''}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Mobile Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone ?? ''}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+977 9801234567"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Alternative Contact Number (Optional)
                </label>
                <input
                  type="tel"
                  value={altPhone ?? ''}
                  onChange={(e) => setAltPhone(e.target.value)}
                  placeholder="+977 01-4412345"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* SECTION B: Business Information */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Building className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">B. Business & Store Information</h2>
                <p className="text-xs text-slate-500">Store identity, category and legal identifiers</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Store / Business Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={businessName ?? ''}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Baneshwor Fresh Grocers"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Business Category <span className="text-rose-500">*</span>
                </label>
                <select
                  value={businessCategory ?? 'Fresh Produce'}
                  onChange={(e) => setBusinessCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  {STORE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  PAN / VAT Number (Optional initially)
                </label>
                <input
                  type="text"
                  value={panVatNumber ?? ''}
                  onChange={(e) => setPanVatNumber(e.target.value)}
                  placeholder="e.g. 601234567"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Business Description
                </label>
                <textarea
                  rows={3}
                  value={businessDescription ?? ''}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  placeholder="Tell us about the products you sell, your specialties, and your store history..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Business Contact Phone
                </label>
                <input
                  type="tel"
                  value={businessContactPhone ?? ''}
                  onChange={(e) => setBusinessContactPhone(e.target.value)}
                  placeholder="e.g. 01-4412345 or +977 9801234567"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Company Registration Number
                </label>
                <input
                  type="text"
                  value={registrationNumber ?? ''}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  placeholder="e.g. REG-KTM-2080-1234"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* SECTION C: Store Location */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 overflow-visible">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">C. Store Physical Location</h2>
                <p className="text-xs text-slate-500">Nepal administrative address for delivery dispatch</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label htmlFor="store-province" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Province <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="store-province"
                    value={province}
                    onChange={(e) => {
                      const nextProvince = e.target.value;
                      setProvince(nextProvince);
                      const nextDistricts = getDistrictOptions(nextProvince, '');
                      if (nextDistricts.length > 0) {
                        const nextDist = nextDistricts[0];
                        setDistrict(nextDist);
                        const nextMunis = getMunicipalityOptions(nextDist, '');
                        if (nextMunis.length > 0) setMunicipality(nextMunis[0]);
                      }
                    }}
                    className="appearance-none w-full pl-4 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    {NEPAL_PROVINCES.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label htmlFor="store-district" className="block text-xs font-bold text-slate-700 mb-1.5">
                  District <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="store-district"
                    required
                    value={district}
                    onChange={(e) => {
                      const nextDist = e.target.value;
                      setDistrict(nextDist);
                      const nextMunis = getMunicipalityOptions(nextDist, '');
                      if (nextMunis.length > 0) setMunicipality(nextMunis[0]);
                    }}
                    className="appearance-none w-full pl-4 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    {getDistrictOptions(province, district).map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label htmlFor="store-municipality" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Municipality / Local Body <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="store-municipality"
                    required
                    value={municipality}
                    onChange={(e) => setMunicipality(e.target.value)}
                    className="appearance-none w-full pl-4 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    {getMunicipalityOptions(district, municipality).map((muni) => (
                      <option key={muni} value={muni}>
                        {muni}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Ward Number
                </label>
                <input
                  type="text"
                  value={wardNumber ?? ''}
                  onChange={(e) => setWardNumber(e.target.value)}
                  placeholder="e.g. 10"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Complete Street Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={completeAddress ?? ''}
                  onChange={(e) => setCompleteAddress(e.target.value)}
                  placeholder="e.g. New Baneshwor, Near Eyeplex Mall, Shop #12"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-700">
                  Pin Store GPS Location on Map
                </label>
                <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 mb-2.5">
                <div ref={placeSearchContainerRef} className="relative flex-1">
                  <div className="relative flex items-center">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                    <input
                      type="text"
                      value={locationSearch}
                      onChange={(e) => setLocationSearch(e.target.value)}
                      onFocus={() => {
                        if (
                          locationSearch.trim().length >= NOMINATIM_MIN_QUERY_LENGTH &&
                          (searchResults.length > 0 || searchError || hasSearchedPlace)
                        ) {
                          setSearchDropdownOpen(true);
                        }
                      }}
                      placeholder="Search area, chowk, or landmark in Nepal (e.g., Gramin Chowk, Lahan)..."
                      aria-label="Search store location in Nepal"
                      className="w-full pl-9 pr-9 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                    />
                    {isSearchingPlace ? (
                      <Loader2 className="w-4 h-4 text-emerald-600 animate-spin absolute right-3" />
                    ) : (
                      locationSearch && (
                        <button
                          type="button"
                          onClick={() => {
                            setLocationSearch('');
                            setSearchResults([]);
                            setSearchError(null);
                            setHasSearchedPlace(false);
                            setSearchDropdownOpen(false);
                          }}
                          aria-label="Clear location search"
                          className="absolute right-2.5 p-1 rounded-md text-slate-400 hover:text-slate-700"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )
                    )}
                  </div>

                  {searchDropdownOpen && (
                    <div
                      role="listbox"
                      aria-label="Matching places in Nepal"
                      className="absolute left-0 right-0 top-full mt-1.5 z-[1100] rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden max-h-64 overflow-y-auto"
                    >
                      {isSearchingPlace && searchResults.length === 0 ? (
                        <div className="px-3.5 py-3 text-xs text-slate-600 flex items-center gap-2">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                          Searching places in Nepal...
                        </div>
                      ) : searchError ? (
                        <div className="px-3.5 py-3 text-xs text-rose-600 flex items-center gap-2">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{searchError}</span>
                        </div>
                      ) : searchResults.length > 0 ? (
                        <ul className="divide-y divide-slate-100">
                          {searchResults.map((place) => {
                            const primary =
                              place.name?.trim() ||
                              place.display_name.split(',')[0]?.trim() ||
                              place.display_name;
                            return (
                              <li key={String(place.place_id)}>
                                <button
                                  type="button"
                                  onClick={() => handleSelectSearchPlace(place)}
                                  className="w-full text-left px-3.5 py-2.5 hover:bg-emerald-50 transition-colors flex items-start gap-2.5"
                                >
                                  <MapPin className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-bold text-slate-900 truncate">
                                      {primary}
                                    </p>
                                    <p className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">
                                      {place.display_name}
                                    </p>
                                  </div>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      ) : hasSearchedPlace ? (
                        <div className="px-3.5 py-3 text-xs text-slate-600">
                          No matching places found in Nepal. Try another landmark or click directly on the map.
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleUseCurrentGps}
                  disabled={isDetectingGps}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 whitespace-nowrap transition-colors disabled:opacity-60 shrink-0 cursor-pointer"
                >
                  {isDetectingGps ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Detecting...</span>
                    </>
                  ) : (
                    <>
                      <Crosshair className="w-3.5 h-3.5" />
                      <span>Use Current GPS</span>
                    </>
                  )}
                </button>
              </div>

              {gpsError && (
                <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 mb-2 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{gpsError}</span>
                </p>
              )}

              <LeafletLocationPicker
                coords={coords}
                onChangeCoords={handleMapPinChange}
                focusZoom={16}
                className="w-full h-56 sm:h-64 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100"
              />
              <p className="text-[11px] text-slate-500 mt-1.5">
                Search for a landmark or click &ldquo;Use Current GPS&rdquo;, then drag or click the green pin to fine-tune your exact storefront entrance.
              </p>
            </div>
          </div>

          {/* SECTION D: Business Documents */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 overflow-visible">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">D. Business Documents &amp; Logo</h2>
                <p className="text-xs text-slate-500">Upload documents (.pdf, .doc, .docx) or images (.jpg, .png, .webp)</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Store Logo (Image or PDF/DOC)
                </label>
                <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:border-emerald-500 cursor-pointer transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {uploadingField === 'logo' ? (
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-600 shrink-0" />
                    ) : logoUrl ? (
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Upload className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span className="text-xs font-semibold text-slate-700 truncate">
                      {logoUrl ? 'Logo uploaded cleanly' : 'Choose logo file (.jpg, .png, .webp, .pdf)'}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-600 shrink-0">Browse</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,image/*"
                    onChange={(e) => handleFileUpload(e.target.files?.[0], 'logo')}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={logoUrl ?? ''}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="or paste direct logo URL"
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  PAN / VAT Certificate (.pdf, .doc, .docx, image)
                </label>
                <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:border-emerald-500 cursor-pointer transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {uploadingField === 'pan' ? (
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-600 shrink-0" />
                    ) : panVatDocUrl ? (
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Upload className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span className="text-xs font-semibold text-slate-700 truncate">
                      {panVatDocUrl ? 'PAN / VAT file uploaded' : 'Choose PAN/VAT (.pdf, .doc, .docx, img)'}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-600 shrink-0">Browse</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,image/*"
                    onChange={(e) => handleFileUpload(e.target.files?.[0], 'pan')}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={panVatDocUrl ?? ''}
                  onChange={(e) => setPanVatDocUrl(e.target.value)}
                  placeholder="or paste PAN/VAT file URL"
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Company Registration Certificate (.pdf, .doc, .docx, image)
                </label>
                <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:border-emerald-500 cursor-pointer transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {uploadingField === 'reg' ? (
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-600 shrink-0" />
                    ) : registrationDocUrl ? (
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Upload className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span className="text-xs font-semibold text-slate-700 truncate">
                      {registrationDocUrl ? 'Company registration file uploaded' : 'Choose registration file (.pdf, .doc, .docx, .jpg, .png, .webp)'}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-600 shrink-0">Browse</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,image/*"
                    onChange={(e) => handleFileUpload(e.target.files?.[0], 'reg')}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={registrationDocUrl ?? ''}
                  onChange={(e) => setRegistrationDocUrl(e.target.value)}
                  placeholder="or paste registration certificate URL"
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* SECTION E: Declaration */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-start gap-3">
              <input
                id="declaration"
                type="checkbox"
                required
                checked={Boolean(declarationConfirmed)}
                onChange={(e) => setDeclarationConfirmed(e.target.checked)}
                className="w-5 h-5 mt-0.5 rounded-md text-emerald-600 focus:ring-emerald-500 border-slate-300 cursor-pointer"
              />
              <label htmlFor="declaration" className="text-xs text-slate-600 leading-relaxed cursor-pointer select-none">
                <span className="font-bold text-slate-900">Legal Declaration:</span> I hereby declare that all submitted information and documents are accurate, authentic, and complete. I agree to OyoPasal Merchant Partner Terms & Conditions. I understand that submitting this application does not guarantee automatic approval, and that my application will be reviewed and verified by OyoPasal administrators before store activation.
              </label>
            </div>
          </div>

          {/* Submit Action & Login as a Seller Link */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="text-xs text-slate-500 text-center sm:text-left space-y-1">
              <p>Applications are typically reviewed within 24–48 business hours.</p>
              <p className="text-sm font-medium text-slate-700">
                Already have a seller account?{' '}
                <Link
                  to="/seller"
                  className="text-emerald-600 hover:text-emerald-700 font-bold underline transition-colors"
                >
                  Login as a Seller →
                </Link>
              </p>
            </div>
            <button
              type="submit"
              disabled={submitting || !declarationConfirmed}
              className="w-full sm:w-auto py-3.5 px-8 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base shadow-lg shadow-emerald-900/20 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Submitting Application...</span>
                </>
              ) : (
                <>
                  <span>Submit Seller Application</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
