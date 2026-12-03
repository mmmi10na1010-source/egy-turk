import React, { useState } from 'react';
import { X, Check, Megaphone, Info, Zap } from 'lucide-react';
import { AdSettings } from '../types';
import { DEFAULT_SMARTLINK_URL } from './SmartBannerAd';

interface AdsManagerModalProps {
  initialSettings: AdSettings;
  onSave: (settings: AdSettings) => void;
  onClose: () => void;
}

export const AdsManagerModal: React.FC<AdsManagerModalProps> = ({
  initialSettings,
  onSave,
  onClose
}) => {
  const [isEnabled, setIsEnabled] = useState(
    initialSettings.isEnabled !== undefined ? initialSettings.isEnabled : true
  );
  const [smartlinkUrl, setSmartlinkUrl] = useState(
    initialSettings.smartlinkUrl || DEFAULT_SMARTLINK_URL
  );
  const [headerScript, setHeaderScript] = useState(initialSettings.headerScript || '');
  const [playerBannerHtml, setPlayerBannerHtml] = useState(initialSettings.playerBannerHtml || '');
  const [homeBannerHtml, setHomeBannerHtml] = useState(initialSettings.homeBannerHtml || '');
  const [episodesBannerHtml, setEpisodesBannerHtml] = useState(
    initialSettings.episodesBannerHtml || ''
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      isEnabled,
      smartlinkUrl: smartlinkUrl.trim() || DEFAULT_SMARTLINK_URL,
      headerScript: headerScript.trim(),
      playerBannerHtml: playerBannerHtml.trim(),
      homeBannerHtml: homeBannerHtml.trim(),
      episodesBannerHtml: episodesBannerHtml.trim()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0e0e14] border border-zinc-800 rounded-3xl p-6 sm:p-7 shadow-2xl my-auto max-h-[92vh] overflow-y-auto space-y-5 animate-in fade-in duration-200">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-r from-[#b91c1c] to-[#881337] text-white shadow-md">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>إدارة إعلانات موقع ايجي تورك (EGY TURK)</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-red-950 border border-red-800 text-red-300 font-mono">
                  ADS MANAGER
                </span>
              </h2>
              <p className="text-xs text-zinc-400">
                تحكم كامل في شبكات Adsterra وMonetag والبنرات الممولة لزيادة الأرباح
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#161620] text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-[#12121a] border border-emerald-800/50 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span>الشبكات الإعلانية المفعلة حالياً تلقائياً في الموقع:</span>
            </div>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {[
                'Monetag OnClick (#12379773)',
                'Monetag Vignette (#12379776)',
                'Adsterra Popunder (#32519660)',
                'Adsterra Social Bar (#32519661)',
                'Adsterra Smartlink (#32519662)',
                'بوابة تشغيل الفيديو (Play Gate)'
              ].map((zone) => (
                <span
                  key={zone}
                  className="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-700/50 text-emerald-200 font-semibold"
                >
                  ✓ {zone}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-[#161620] border border-zinc-800">
            <div>
              <h4 className="text-sm font-bold text-white">تفعيل بنرات وروابط Smartlink الإعلانية</h4>
              <p className="text-xs text-zinc-400">
                تظهر في الرئيسية، فوق الحلقات، وفي زر التحميل السريع وأسفل المشغل
              </p>
            </div>

            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isEnabled}
                onChange={(e) => setIsEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#881337]"></div>
            </label>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-zinc-200">
              رابط Smartlink للتحميل السريع والبنرات التفاعلية (Adsterra / Monetag Direct Link)
            </label>
            <input
              type="text"
              value={smartlinkUrl}
              onChange={(e) => setSmartlinkUrl(e.target.value)}
              placeholder="https://..."
              dir="ltr"
              className="w-full bg-[#161620] border border-zinc-700 focus:border-[#b91c1c] rounded-xl px-3.5 py-2.5 text-xs text-white font-mono outline-none text-left"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-red-950/35 border border-red-800/60 text-red-300 text-xs flex items-start gap-2.5">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">لزيادة الدخل بشكل إضافي (بنرات Native &amp; 728x90):</p>
              <p className="text-zinc-300 text-[11px] leading-relaxed">
                يمكنك وضع أكواد Native Banner أو 300x250 / 728x90 من Adsterra أو Monetag في الخانات أدناه لتظهر بجانب Smartlink في كل الصفحات.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-zinc-200">
              كود إضافي في الهيدر (Header Script - مثل In-Page Push أو Anti-AdBlock)
            </label>
            <textarea
              rows={2}
              value={headerScript}
              onChange={(e) => setHeaderScript(e.target.value)}
              placeholder='<script async src="..."></script>'
              dir="ltr"
              className="w-full bg-[#161620] border border-zinc-700 focus:border-[#b91c1c] rounded-xl p-3 text-xs text-white font-mono outline-none text-left"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-zinc-200">
              كود بنر أسفل مشغل الفيديو (Player Banner / Native Ads)
            </label>
            <textarea
              rows={2}
              value={playerBannerHtml}
              onChange={(e) => setPlayerBannerHtml(e.target.value)}
              placeholder="<!-- ضع كود البنر هنا HTML أو Script -->"
              dir="ltr"
              className="w-full bg-[#161620] border border-zinc-700 focus:border-[#b91c1c] rounded-xl p-3 text-xs text-white font-mono outline-none text-left"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-zinc-200">
              كود بنر فوق قائمة الحلقات (Episodes Page Banner)
            </label>
            <textarea
              rows={2}
              value={episodesBannerHtml}
              onChange={(e) => setEpisodesBannerHtml(e.target.value)}
              placeholder="<!-- ضع كود البنر لصفحة المسلسل والحلقات هنا -->"
              dir="ltr"
              className="w-full bg-[#161620] border border-zinc-700 focus:border-[#b91c1c] rounded-xl p-3 text-xs text-white font-mono outline-none text-left"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-zinc-200">
              كود بنر الصفحة الرئيسية (Home Banner)
            </label>
            <textarea
              rows={2}
              value={homeBannerHtml}
              onChange={(e) => setHomeBannerHtml(e.target.value)}
              placeholder="<!-- ضع كود بنر الصفحة الرئيسية هنا -->"
              dir="ltr"
              className="w-full bg-[#161620] border border-zinc-700 focus:border-[#b91c1c] rounded-xl p-3 text-xs text-white font-mono outline-none text-left"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#161620] hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700 text-xs font-semibold transition-colors"
            >
              إلغاء
            </button>

            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#b91c1c] to-[#881337] hover:from-[#dc2626] hover:to-[#9F1239] text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5 active:scale-95"
            >
              <Check className="w-4 h-4" />
              <span>حفظ إعدادات الإعلانات</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
