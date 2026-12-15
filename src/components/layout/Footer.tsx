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
            <div className="flex items-center gap-2">
              <a
                href="#google-play"
                onClick={(e) => e.preventDefault()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-bold border border-slate-800 dark:border-slate-700 hover:bg-slate-800 transition-colors"
              >
                <span>Google Play</span>
              </a>
              <a
                href="#app-store"
                onClick={(e) => e.preventDefault()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-bold border border-slate-800 dark:border-slate-700 hover:bg-slate-800 transition-colors"
              >
                <span>App Store</span>
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 mr-1 inline-flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-[#059669] dark:text-emerald-400" />
              <span>We Accept:</span>
            </span>
            {[
              { name: 'eSewa', cls: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' },
              { name: 'Khalti', cls: 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800' },
              { name: 'Fonepay', cls: 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800' },
              { name: 'Cash on Delivery', cls: 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800' },
              { name: 'Bank Transfer', cls: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700' },
            ].map((method) => (
              <span
                key={method.name}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold ${method.cls}`}
              >
                {method.name}
              </span>
            ))}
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
              {['Facebook', 'Instagram', 'YouTube', 'TikTok', 'Viber'].map((network) => (
                <a
                  key={network}
                  href={`#${network.toLowerCase()}`}
                  onClick={(e) => e.preventDefault()}
                  aria-label={network}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-400 hover:text-[#059669] dark:hover:text-emerald-400 transition-colors"
                >
                  {network}
                </a>
              ))}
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
