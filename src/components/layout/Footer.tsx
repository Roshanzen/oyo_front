import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Smartphone, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context';
import BrandLogo from '../common/BrandLogo';

export default function Footer() {
  const { setBecomeSellerModalOpen, publicSettings } = useApp();
  const supportInfo = publicSettings?.store_support;

  const supportPhone = supportInfo?.phone || '9843118830';
  const supportEmail = supportInfo?.email || 'support@oyopasal.com';
  const supportAddress = supportInfo?.address || 'Kathmandu, Nepal';

  return (
    <footer className="w-full mt-auto border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0F172A] text-slate-600 dark:text-slate-300 pt-10 pb-24 md:pb-8 transition-colors duration-200">
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Tier 1: 5-Column Links Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8 pb-8 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <h4 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mb-3">
              About Oyo Pasal
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/privacy-policy" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Our Story</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Our Mission &amp; Vision</Link></li>
              <li><Link to="/stores" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Why Choose Oyo Pasal?</Link></li>
              <li><Link to="/stores" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Our Farmers &amp; Suppliers</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Quality Assurance</Link></li>
              <li><a href={`mailto:${supportEmail}`} className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Contact Information</a></li>
              <li><Link to="/rider/apply" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Careers</Link></li>
              <li><Link to="/search" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Blog / News</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mb-3">
              Shop &amp; Categories
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/categories" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">All Departments</Link></li>
              <li><Link to="/search?search=Fruits%20%26%20Vegetables" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Fruits &amp; Vegetables</Link></li>
              <li><Link to="/search?search=Grocery" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Grocery &amp; Staples</Link></li>
              <li><Link to="/search?search=Dairy" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Dairy &amp; Bakery</Link></li>
              <li><Link to="/search?search=Meat" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Meat &amp; Seafood</Link></li>
              <li><Link to="/search?search=Beverages" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Beverages</Link></li>
              <li><Link to="/search?search=Household" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Household Essentials</Link></li>
              <li><Link to="/search?section=top_deals" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Today&apos;s Deals</Link></li>
              <li><Link to="/search?section=top_deals" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Flash Sale</Link></li>
              <li><Link to="/search?ordering=-created_at" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">New Arrivals</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mb-3">
              Customer Service
            </h4>
            <ul className="space-y-2 text-xs">
              <li><a href={`mailto:${supportEmail}?subject=Help%20Center`} className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Help Center</a></li>
              <li><Link to="/privacy-policy" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">FAQs</Link></li>
              <li><a href={`tel:+977${supportPhone.replace(/\D/g, '')}`} className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Contact Us</a></li>
              <li><Link to="/account?tab=orders" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Track Your Order</Link></li>
              <li><Link to="/account?tab=addresses" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Delivery Information</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Shipping Policy</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Return &amp; Refund Policy</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Cancellation Policy</Link></li>
              <li><a href={`mailto:${supportEmail}?subject=Report%20a%20Problem`} className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Report a Problem</a></li>
              <li><a href={`mailto:${supportEmail}?subject=Customer%20Feedback`} className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Customer Feedback</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mb-3">
              My Account
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/account" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">My Profile</Link></li>
              <li><Link to="/account?tab=orders" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">My Orders</Link></li>
              <li><Link to="/account?tab=wishlist" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">My Wishlist</Link></li>
              <li><Link to="/account?tab=addresses" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Saved Addresses</Link></li>
              <li><Link to="/account" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Wallet</Link></li>
              <li><Link to="/account" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Loyalty Points</Link></li>
              <li><Link to="/account" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Coupons &amp; Rewards</Link></li>
              <li><Link to="/search" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Recently Viewed</Link></li>
              <li><Link to="/account?tab=orders" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Reorder</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mb-3">
              For Business
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => setBecomeSellerModalOpen(true)}
                  className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors cursor-pointer text-left"
                >
                  Become a Seller
                </button>
              </li>
              <li><Link to="/become-seller" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Seller Registration</Link></li>
              <li><Link to="/seller" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Seller Login</Link></li>
              <li><Link to="/seller" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Vendor Dashboard</Link></li>
              <li><Link to="/vendor/privacy-policy" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Seller Support</Link></li>
              <li><Link to="/rider/apply" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Become a Delivery Partner</Link></li>
              <li><Link to="/rider" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Delivery Partner Login</Link></li>
              <li><Link to="/become-seller" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Become a Farmer Partner</Link></li>
              <li><Link to="/become-seller" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Wholesale / Bulk Supply</Link></li>
            </ul>
          </div>
        </div>

        {/* Tier 2: App Download & Payment Badges Strip */}
        <div className="py-5 border-b border-slate-200/80 dark:border-slate-800 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
              <Smartphone className="w-4 h-4 text-[#059669] dark:text-emerald-400" />
              <span>Download Our App — Shop Anytime, Anywhere</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Official-style Google Play Badge */}
              <a
                href="#google-play"
                onClick={(e) => e.preventDefault()}
                aria-label="Get it on Google Play"
                className="inline-flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-[#0B1220] text-white border border-slate-800 dark:border-slate-700 shadow-sm hover:-translate-y-0.5 hover:bg-slate-900 hover:shadow-md transition-all duration-200"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 0 1-.443-1.186V3c0-.465.17-.886.443-1.186z"
                  />
                  <path
                    fill="#34A853"
                    d="M17.245 8.548L13.793 12l-10.183-10.186c.385-.313.94-.378 1.473-.073l12.162 6.807z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M20.662 10.46c1.057.592 1.057 2.488 0 3.08l-3.417 1.912L13.793 12l3.452-3.452 3.417 1.912z"
                  />
                  <path
                    fill="#EA4335"
                    d="M13.793 12l3.452 3.452-12.162 6.807c-.533.305-1.088.24-1.473-.073L13.793 12z"
                  />
                </svg>
                <div className="flex flex-col text-left leading-none">
                  <span className="text-[9px] font-medium uppercase tracking-wider text-slate-300">
                    GET IT ON
                  </span>
                  <span className="text-[13px] font-bold tracking-tight text-white mt-0.5">
                    Google Play
                  </span>
                </div>
              </a>

              {/* Official-style Apple App Store Badge */}
              <a
                href="#app-store"
                onClick={(e) => e.preventDefault()}
                aria-label="Download on the App Store"
                className="inline-flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-[#0B1220] text-white border border-slate-800 dark:border-slate-700 shadow-sm hover:-translate-y-0.5 hover:bg-slate-900 hover:shadow-md transition-all duration-200"
              >
                <svg className="w-5 h-5 shrink-0 text-white" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                </svg>
                <div className="flex flex-col text-left leading-none">
                  <span className="text-[9px] font-medium tracking-tight text-slate-300">
                    Download on the
                  </span>
                  <span className="text-[13px] font-bold tracking-tight text-white mt-0.5">
                    App Store
                  </span>
                </div>
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 mr-1 inline-flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-[#059669] dark:text-emerald-400" />
              <span>We Accept:</span>
            </span>

            {/* eSewa Official Brand Badge */}
            <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white dark:bg-[#111827] border border-[#60BB46]/45 dark:border-[#60BB46]/50 shadow-2xs">
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <rect width="24" height="24" rx="6" fill="#60BB46" />
                <path
                  d="M7.2 12.6c0-2.7 2.1-4.8 4.9-4.8 2.4 0 4.2 1.6 4.5 3.9H9.9c.3 1.3 1.3 2.1 2.7 2.1 1 0 1.9-.4 2.5-1l1.2 1.3c-.9 1-2.2 1.6-3.8 1.6-3 0-5.3-2-5.3-3.1zm7.2-1.8c-.3-1.1-1.2-1.8-2.4-1.8-1.2 0-2.1.7-2.4 1.8h4.8z"
                  fill="#FFFFFF"
                />
                <path d="M15.8 5.2c1.4 0 2.5.9 2.8 2.2-1.4.2-2.6-.7-2.8-2.2z" fill="#D9F99D" />
              </svg>
              <span className="text-xs font-extrabold tracking-tight text-[#439A2B] dark:text-[#78D65E]">
                eSewa
              </span>
            </span>

            {/* Khalti Official Brand Badge */}
            <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white dark:bg-[#111827] border border-[#5C2D91]/35 dark:border-purple-500/45 shadow-2xs">
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <rect width="24" height="24" rx="6" fill="#5C2D91" />
                <path
                  d="M7.5 6.5h2.4v4.6l4.4-4.6h3l-4.8 5.1L17.6 17.5h-3.1l-4-4.8-.6.6v4.2H7.5V6.5z"
                  fill="#FFFFFF"
                />
              </svg>
              <span className="text-xs font-extrabold tracking-tight text-[#5C2D91] dark:text-purple-300">
                Khalti
              </span>
            </span>

            {/* Fonepay Official Brand Badge */}
            <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white dark:bg-[#111827] border border-[#E11D48]/35 dark:border-rose-500/45 shadow-2xs">
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <rect width="24" height="24" rx="6" fill="#E11D48" />
                <path
                  d="M14.2 6.8c2.2.7 3.8 2.8 3.8 5.2s-1.6 4.5-3.8 5.2v-1.9c1.2-.6 2-1.9 2-3.3s-.8-2.7-2-3.3V6.8z"
                  fill="#FFE4E6"
                />
                <path
                  d="M7.5 7.5h5.2v2.1H9.8v1.6h2.4v2H9.8v3.3H7.5v-9z"
                  fill="#FFFFFF"
                />
              </svg>
              <span className="text-xs font-extrabold tracking-tight text-[#D32F2F] dark:text-rose-400">
                Fonepay
              </span>
            </span>

            {/* Cash on Delivery Badge */}
            <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-amber-50/80 dark:bg-amber-950/40 border border-amber-300/70 dark:border-amber-700/60 shadow-2xs">
              <svg className="w-4 h-4 shrink-0 text-[#D97706] dark:text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="6" width="20" height="12" rx="2.5" />
                <circle cx="12" cy="12" r="2.5" />
                <path d="M6 12h.01M18 12h.01" />
              </svg>
              <span className="text-[11px] font-bold text-amber-900 dark:text-amber-200 whitespace-nowrap">
                Cash on Delivery
              </span>
            </span>

            {/* Bank Transfer Badge */}
            <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700 shadow-2xs">
              <svg className="w-4 h-4 shrink-0 text-[#334155] dark:text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 10h18" />
                <path d="M12 3L3 8v2h18V8l-9-5z" />
                <path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8" />
                <path d="M3 20h18" />
              </svg>
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                Bank Transfer
              </span>
            </span>
          </div>
        </div>

        {/* Tier 3: Bottom Brand Bar */}
        <div className="pt-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/" className="inline-flex items-center" aria-label="OyoPasal Home">
                <BrandLogo variant="header" height={34} inverted={false} />
              </Link>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                OYO PASAL — Fresh &amp; Fast Delivery
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0" />
                <span>{supportAddress}</span>
              </span>
              <a
                href={`tel:+977${supportPhone.replace(/\D/g, '')}`}
                className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-[#059669] dark:hover:text-emerald-400 font-semibold tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0" />
                <span>{supportPhone}</span>
              </a>
              <a
                href={`mailto:${supportEmail}`}
                className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-[#059669] dark:hover:text-emerald-400 font-semibold"
              >
                <Mail className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0" />
                <span>{supportEmail}</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href="#facebook"
                onClick={(e) => e.preventDefault()}
                aria-label="Facebook"
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:-translate-y-0.5 hover:border-[#1877F2]/50 hover:bg-[#1877F2]/5 hover:text-[#1877F2] dark:hover:text-[#60A5FA] transition-all duration-150"
              >
                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" fill="#1877F2" />
                  <path
                    d="M15.1 12.7l.4-2.4h-2.3V8.7c0-.7.3-1.3 1.4-1.3h1.1V5.3s-1-.2-1.9-.2c-1.9 0-3.2 1.2-3.2 3.3v1.9H8.5v2.4h2.1v5.8c.4.1.9.1 1.4.1.5 0 .9 0 1.4-.1v-5.8h1.7z"
                    fill="#FFFFFF"
                  />
                </svg>
                <span>Facebook</span>
              </a>

              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                aria-label="Instagram"
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:-translate-y-0.5 hover:border-[#E4405F]/50 hover:bg-[#E4405F]/5 hover:text-[#E4405F] dark:hover:text-pink-400 transition-all duration-150"
              >
                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <defs>
                    <linearGradient id="oyopasal-ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#F58529" />
                      <stop offset="50%" stopColor="#E4405F" />
                      <stop offset="100%" stopColor="#8134AF" />
                    </linearGradient>
                  </defs>
                  <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#oyopasal-ig-grad)" />
                  <circle cx="12" cy="12" r="4.2" fill="none" stroke="#FFFFFF" strokeWidth="1.9" />
                  <circle cx="17.2" cy="6.8" r="1.2" fill="#FFFFFF" />
                </svg>
                <span>Instagram</span>
              </a>

              <a
                href="#youtube"
                onClick={(e) => e.preventDefault()}
                aria-label="YouTube"
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:-translate-y-0.5 hover:border-[#FF0000]/50 hover:bg-[#FF0000]/5 hover:text-[#FF0000] dark:hover:text-red-400 transition-all duration-150"
              >
                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M21.8 8.001a2.75 2.75 0 0 0-1.94-1.948C18.14 5.6 12 5.6 12 5.6s-6.14 0-7.86.453A2.75 2.75 0 0 0 2.2 8.001C1.75 9.73 1.75 12 1.75 12s0 2.27.45 3.999a2.75 2.75 0 0 0 1.94 1.948C5.86 18.4 12 18.4 12 18.4s6.14 0 7.86-.453a2.75 2.75 0 0 0 1.94-1.948C22.25 14.27 22.25 12 22.25 12s0-2.27-.45-3.999z"
                    fill="#FF0000"
                  />
                  <path d="M10 15.1V8.9l5.2 3.1-5.2 3.1z" fill="#FFFFFF" />
                </svg>
                <span>YouTube</span>
              </a>

              <a
                href="#tiktok"
                onClick={(e) => e.preventDefault()}
                aria-label="TikTok"
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:-translate-y-0.5 hover:border-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/80 transition-all duration-150"
              >
                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M15.8 3.2c.6 1.6 1.8 2.8 3.4 3.2v2.4c-1.3-.1-2.5-.5-3.4-1.2v6.1a5.3 5.3 0 1 1-4.6-5.2v2.5a2.8 2.8 0 1 0 2.1 2.7V3.2h2.5z"
                    fill="#25F4EE"
                    transform="translate(-0.7, -0.5)"
                  />
                  <path
                    d="M15.8 3.2c.6 1.6 1.8 2.8 3.4 3.2v2.4c-1.3-.1-2.5-.5-3.4-1.2v6.1a5.3 5.3 0 1 1-4.6-5.2v2.5a2.8 2.8 0 1 0 2.1 2.7V3.2h2.5z"
                    fill="#FE2C55"
                    transform="translate(0.7, 0.5)"
                  />
                  <path
                    d="M15.8 3.2c.6 1.6 1.8 2.8 3.4 3.2v2.4c-1.3-.1-2.5-.5-3.4-1.2v6.1a5.3 5.3 0 1 1-4.6-5.2v2.5a2.8 2.8 0 1 0 2.1 2.7V3.2h2.5z"
                    className="fill-slate-900 dark:fill-white"
                  />
                </svg>
                <span>TikTok</span>
              </a>

              <a
                href="#viber"
                onClick={(e) => e.preventDefault()}
                aria-label="Viber"
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:-translate-y-0.5 hover:border-[#7360F2]/50 hover:bg-[#7360F2]/5 hover:text-[#7360F2] dark:hover:text-violet-400 transition-all duration-150"
              >
                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 2.5c-5.4 0-9.2 3.4-9.2 8.2 0 2.7 1.2 4.9 3.2 6.3v3.3l3.1-1.7c.9.2 1.9.3 2.9.3 5.4 0 9.2-3.4 9.2-8.2S17.4 2.5 12 2.5z"
                    fill="#7360F2"
                  />
                  <path
                    d="M15.7 14.3c-.4.4-1.1.8-1.7.7-1.6-.2-3.7-1.5-4.9-3.1-.8-1-1.4-2.2-1.5-3.2 0-.6.4-1.2.9-1.5.3-.2.7-.2 1 .1l1.1 1.4c.2.3.2.7 0 .9l-.5.5c.4.8 1.2 1.7 2 2.1l.6-.5c.2-.2.6-.2.9 0l1.4 1.1c.3.3.4.8.1 1.2l.6.3z"
                    fill="#FFFFFF"
                  />
                </svg>
                <span>Viber</span>
              </a>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span>© 2026 Oyo Pasal. All Rights Reserved.</span>
              <span>·</span>
              <span>Developed by <strong className="text-slate-700 dark:text-slate-200">Web Factory</strong></span>
              <span>·</span>
              <span className="font-semibold text-[#059669] dark:text-emerald-400">A Proud Nepali Business</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Link to="/privacy-policy" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Privacy Policy</Link>
              <span>|</span>
              <Link to="/privacy-policy" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Terms &amp; Conditions</Link>
              <span>|</span>
              <Link to="/privacy-policy" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Return Policy</Link>
              <span>|</span>
              <Link to="/privacy-policy" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Delivery Policy</Link>
              <span>|</span>
              <Link to="/vendor/privacy-policy" className="hover:text-[#059669] dark:hover:text-emerald-400 transition-colors">Disclaimer</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
