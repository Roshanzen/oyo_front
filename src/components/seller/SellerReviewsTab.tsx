import React, { useState } from 'react';
import { Package, RefreshCw, Star } from 'lucide-react';
import { TranslatorFn } from '../../i18n';
import { Language, SellerReviewItem } from '../../types';

interface SellerReviewsTabProps {
  sellerReviews: SellerReviewItem[];
  reviewsAvg: number;
  reviewsLoading: boolean;
  reviewsError: string | null;
  language: Language;
  t: TranslatorFn;
  onRefresh: () => void;
}

export default function SellerReviewsTab({
  sellerReviews = [],
  reviewsAvg,
  reviewsLoading,
  reviewsError,
  language,
  t,
  onRefresh,
}: SellerReviewsTabProps) {
  const safeReviews = Array.isArray(sellerReviews) ? sellerReviews : [];
  const [replyOpenId, setReplyOpenId] = useState<string | number | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [savedReplies, setSavedReplies] = useState<Record<string, string>>({});

  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-4 font-sans antialiased">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-100 text-amber-500 flex items-center justify-center shrink-0">
            <Star className="w-4.5 h-4.5 fill-amber-400" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
              {language === 'ne' ? 'ग्राहक समीक्षा र मूल्याङ्कन' : 'Customer Reviews & Ratings'}
            </h2>
            <p className="text-xs font-medium text-slate-500 mt-0.5 tabular-nums">
              Average Store Product Rating:{' '}
              <strong className="font-bold text-amber-600">{reviewsAvg || 0} ★</strong> ({safeReviews.length}{' '}
              {safeReviews.length === 1 ? 'review' : 'reviews'})
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${reviewsLoading ? 'animate-spin text-[#059669]' : ''}`} />
          <span>Refresh Reviews</span>
        </button>
      </div>

      {reviewsError ? (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-between text-xs font-medium">
          <span>{reviewsError}</span>
          <button
            type="button"
            onClick={onRefresh}
            className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : reviewsLoading ? (
        <div className="py-12 text-center text-sm font-medium text-slate-500">{t('common.loading')}</div>
      ) : safeReviews.length === 0 ? (
        <div className="py-12 text-center text-sm font-medium text-slate-500 border border-dashed border-slate-300 bg-[#F8FAFC] rounded-2xl">
          {language === 'ne' ? 'अझै कुनै ग्राहक समीक्षा प्राप्त भएको छैन।' : 'No customer product reviews received yet.'}
        </div>
      ) : (
        <div className="space-y-3">
          {safeReviews.map((rev) => {
            const key = String(rev.id);
            const formattedDate = rev.created_at
              ? new Date(rev.created_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : '';
            const savedReply = savedReplies[key];
            const isReplying = replyOpenId === rev.id;

            return (
              <div
                key={rev.id}
                className="mt-4 p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 hover:border-emerald-300/80 transition-colors"
              >
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 text-slate-400 flex items-center justify-center shrink-0 overflow-hidden">
                      {rev.product_image ? (
                        <img src={rev.product_image} alt={rev.product_name} className="w-full h-full object-cover" />
                      ) : (
                        <Package className="w-4.5 h-4.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 truncate">{rev.product_name}</h4>
                      <div className="flex items-center gap-2 flex-wrap mt-1">
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-700 tabular-nums">
                          ★ {rev.rating}/5
                        </span>
                        {rev.is_verified_purchase && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-[#059669]">
                            Verified Buyer
                          </span>
                        )}
                        {rev.author_name && (
                          <span className="text-xs font-medium text-slate-500">{rev.author_name}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {formattedDate && (
                      <span className="text-[11px] font-medium text-slate-400 tabular-nums">{formattedDate}</span>
                    )}
                    <button
                      type="button"
                      onClick={() => setReplyOpenId(isReplying ? null : rev.id)}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-emerald-300 text-[11px] font-semibold text-slate-700 cursor-pointer transition-colors"
                    >
                      Reply
                    </button>
                  </div>
                </div>

                {rev.title && (
                  <p className="mt-2.5 pl-13 text-[13px] font-semibold text-slate-900">{rev.title}</p>
                )}
                <p className="mt-2.5 pl-13 text-[13px] text-slate-700 leading-relaxed">{rev.comment}</p>

                {savedReply && (
                  <div className="mt-3 ml-13 p-3 rounded-xl bg-white border border-emerald-200/80 text-xs text-slate-700">
                    <span className="font-semibold text-[#059669] mr-1.5">Store Reply:</span>
                    <span>{savedReply}</span>
                  </div>
                )}

                {isReplying && (
                  <div className="mt-3 ml-13 flex items-center gap-2">
                    <input
                      type="text"
                      value={replyDrafts[key] || ''}
                      onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [key]: e.target.value }))}
                      placeholder="Write a thank-you note or response..."
                      className="flex-1 h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const text = (replyDrafts[key] || '').trim();
                        if (!text) return;
                        setSavedReplies((prev) => ({ ...prev, [key]: text }));
                        setReplyOpenId(null);
                      }}
                      className="h-9 px-3.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Post Reply
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
