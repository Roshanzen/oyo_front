import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, Clock } from 'lucide-react';
import { useApp } from '../../context';
import { categoryService } from '../../services';
import { Category } from '../../types';
import { translateCategoryName } from '../../i18n';
import BrandLogo from '../common/BrandLogo';

export default function Footer() {
  const { setBecomeSellerModalOpen, publicSettings, t, language } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);
  const supportInfo = publicSettings?.store_support;

  useEffect(() => {
    let isMounted = true;
    categoryService.getCategories()
      .then((res) => {
        if (!isMounted) return;
        const list = Array.isArray(res?.results) ? res.results : (Array.isArray(res) ? res : []);
        setCategories(list);
      })
      .catch(() => {
        if (isMounted) setCategories([]);
      });

    const handleCategoriesUpdated = () => {
      categoryService.getCategories({ bypassCache: true })
        .then((res) => {
          if (!isMounted) return;
          const list = Array.isArray(res?.results) ? res.results : (Array.isArray(res) ? res : []);
          setCategories(list);
        })
        .catch(() => {});
    };

    window.addEventListener('categories:updated', handleCategoriesUpdated);
    return () => {
      isMounted = false;
      window.removeEventListener('categories:updated', handleCategoriesUpdated);
    };
  }, []);

  const categoryList = Array.isArray(categories) ? categories : [];

  return (
    <footer className="w-full mt-auto border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0F172A] text-slate-600 dark:text-slate-300 pt-10 pb-24 md:pb-10 transition-colors duration-200">
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <Link to="/" className="inline-flex items-center mb-3 group" aria-label="OyoPasal Home">
              <BrandLogo variant="header" height={42} inverted={false} />
            </Link>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {supportInfo?.tagline || t('home.footerTagline')}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mb-3">
              {t('home.footerCategories')}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              {categoryList.slice(0, 5).map((cat) => (
                <li key={cat.id}>
                  <Link to={`/category/${cat.slug}`} className="text-slate-600 dark:text-slate-300 hover:text-[#059669] dark:hover:text-emerald-400 font-medium transition-colors">
                    {translateCategoryName(cat.slug, cat.name, language)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mb-3">
              {t('home.footerCustomerCare')}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link to="/account?tab=orders" className="text-slate-600 dark:text-slate-300 hover:text-[#059669] dark:hover:text-emerald-400 font-medium transition-colors">
                  {t('home.footerTrackOrders')}
                </Link>
              </li>
              <li>
                <Link to="/account?tab=addresses" className="text-slate-600 dark:text-slate-300 hover:text-[#059669] dark:hover:text-emerald-400 font-medium transition-colors">
                  {t('home.footerDeliveryLocs')}
                </Link>
              </li>
              <li>
                <a
                  href="tel:+9779818638565"
                  className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-[#059669] dark:hover:text-emerald-400 font-medium transition-colors tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0" />
                  <span>Helpline: +977 9818638565</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:oyopasal@gmail.com"
                  className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-[#059669] dark:hover:text-emerald-400 font-medium transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0" />
                  <span>Helpdesk: oyopasal@gmail.com</span>
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mb-3">
              {t('home.footerZones')}
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {supportInfo?.address || t('home.footerZonesDesc')}
            </p>
            <div className="mt-3 inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-[11px] font-semibold text-[#059669] dark:text-emerald-400 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0" />
              <span>{supportInfo?.hours || t('home.footerHours')}</span>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
          <span>{t('home.footerRights')}</span>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <Link to="/privacy-policy" className="hover:text-[#059669] font-medium transition-colors">
              {t('home.footerPrivacy')}
            </Link>
            <span className="text-slate-300">·</span>
            <Link to="/vendor/privacy-policy" className="hover:text-[#059669] font-medium transition-colors">
              Vendor Privacy
            </Link>
            <span className="text-slate-300">·</span>
            <span>{t('home.footerTerms')}</span>
            <span className="text-slate-300">·</span>
            <button
              onClick={() => setBecomeSellerModalOpen(true)}
              className="text-[#059669] hover:underline font-semibold cursor-pointer transition-colors"
            >
              {t('home.footerSellerPortal')}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
