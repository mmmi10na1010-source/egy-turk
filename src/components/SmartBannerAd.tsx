import React from 'react';
import { Zap, Download, ExternalLink, Sparkles } from 'lucide-react';
import { AdSlot } from './AdSlot';

export const DEFAULT_SMARTLINK_URL = 'https://directyp.org/4/d31be90179f3df70157b4a3f55ac2970';

interface SmartBannerAdProps {
  customHtml?: string;
  isCustomEnabled?: boolean;
  smartlinkUrl?: string;
  variant?: 'home' | 'player' | 'episodes';
  titleHint?: string;
  className?: string;
}

export const SmartBannerAd: React.FC<SmartBannerAdProps> = ({
  customHtml,
  isCustomEnabled = true,
  smartlinkUrl,
  variant = 'home',
  titleHint,
  className = ''
}) => {
  const targetUrl = (smartlinkUrl && smartlinkUrl.trim()) || DEFAULT_SMARTLINK_URL;
  const hasCustomBanner = Boolean(isCustomEnabled && customHtml && customHtml.trim());

  const copyByVariant = {
    player: {
      headline: titleHint ? `تحميل أو مشاهدة ${titleHint} بأقصى سرعة (1080p FHD)` : 'مشغل وتحميل سريع إضافي بدون تقطيع (1080p FHD)',
      sub: 'سيرفر بديل فائق السرعة وداعم للجوال · ادعم استمرار ايجي تورك',
      cta: 'فتح السيرفر السريع'
    },
    episodes: {
      headline: titleHint ? `روابط التحميل السريع لجميع حلقات ${titleHint}` : 'سيرفرات التحميل السريع والمشاهدة بجودة 4K & FHD',
      sub: 'وصول مباشر وفوري لأحدث السيرفرات السحابية عالية السرعة',
      cta: 'الدخول الآن'
    },
    home: {
      headline: 'مشاهدة وتحميل أحدث المسلسلات التركية بأقصى سرعة بدون تقطيع',
      sub: 'باقة السيرفرات السحابية السريعة (1080p FHD) · مجانية بالكامل',
      cta: 'تفعيل السيرفر السريع'
    }
  }[variant];

  return (
    <div className={`space-y-2.5 ${className}`}>
      {hasCustomBanner && (
        <AdSlot htmlContent={customHtml} label="إعلان ممول" className="my-0" />
      )}

      {isCustomEnabled && (
        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 sm:px-5 sm:py-3.5 rounded-2xl bg-gradient-to-l from-[#1f0810] via-[#130b14] to-[#0e0e14] border border-[#881337]/60 hover:border-red-500/80 shadow-lg transition-all duration-200 hover:-translate-y-0.5"
        >
          <div className="flex items-center gap-3 text-center sm:text-right min-w-0">
            <div className="hidden sm:flex w-10 h-10 rounded-xl bg-gradient-to-br from-[#b91c1c] to-[#881337] text-white items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
              {variant === 'episodes' ? <Download className="w-5 h-5" /> : <Zap className="w-5 h-5 fill-current" />}
            </div>

            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-black text-white group-hover:text-rose-200 transition-colors">
                  {copyByVariant.headline}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800/90 border border-zinc-700 text-zinc-400 font-semibold">
                  إعلان
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 flex items-center justify-center sm:justify-start gap-1">
                <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="truncate">{copyByVariant.sub}</span>
              </p>
            </div>
          </div>

          <span className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#dc2626] to-[#881337] group-hover:from-[#ef4444] group-hover:to-[#9F1239] text-white text-xs font-black shadow-md transition-all">
            <span>{copyByVariant.cta}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </span>
        </a>
      )}
    </div>
  );
};
