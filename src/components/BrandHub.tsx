import React from 'react';
import { Tv, Film, Clapperboard, Crown, Flame, ArrowUpLeft } from 'lucide-react';
import { CategoryId, CATEGORIES_ORDERED } from '../types';

const EGYFLIX_B4_URL = 'https://egyflix.mmmi10na1010.workers.dev/';

interface BrandHubProps {
  onSelectCategory: (id: CategoryId) => void;
}

export const BrandHub: React.FC<BrandHubProps> = ({ onSelectCategory }) => {
  const getIcon = (id: CategoryId) => {
    switch (id) {
      case 'turkish_drama':
        return <Clapperboard className="w-5 h-5 text-red-400 group-hover:scale-105 transition-transform" />;
      case 'turkish_action':
        return <Flame className="w-5 h-5 text-rose-500 group-hover:scale-105 transition-transform" />;
      case 'turkish_historical':
        return <Crown className="w-5 h-5 text-red-300 group-hover:scale-105 transition-transform" />;
      case 'turkish_movies':
        return <Film className="w-5 h-5 text-[#9F1239] group-hover:scale-105 transition-transform" />;
      case 'egyturk_originals':
        return <Tv className="w-5 h-5 text-red-400 group-hover:scale-105 transition-transform" />;
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8 py-5">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3.5">
        {CATEGORIES_ORDERED.map((cat) => (
          <div
            key={cat.id}
            onClick={() => onSelectCategory(cat.id)}
            className="group relative cursor-pointer rounded-xl p-3.5 bg-gradient-to-b from-[#14141b] to-[#0c0c11] border border-zinc-800/90 hover:border-[#9F1239]/80 shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 flex items-center gap-3 h-20"
          >
            <div className="p-2.5 rounded-xl bg-[#09090d] border border-zinc-800 group-hover:border-[#881337]/60 shrink-0">
              {getIcon(cat.id)}
            </div>

            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-white group-hover:text-rose-200 transition-colors truncate">
                {cat.titleAr}
              </span>
              <span className="text-[11px] text-zinc-400 truncate">
                {cat.descriptionAr}
              </span>
            </div>
          </div>
        ))}

        <a
          href={EGYFLIX_B4_URL}
          rel="noopener noreferrer"
          title="الانتقال إلى منصة EGYFLIX - أفلام ومسلسلات أجنبية وانميشن"
          className="group relative cursor-pointer rounded-xl p-3.5 bg-gradient-to-l from-[#1c0911] via-[#130b14] to-[#0c0c11] border border-[#881337]/70 hover:border-red-500/80 shadow-md hover:shadow-[0_4px_20px_rgba(229,9,20,0.2)] transition-all duration-200 hover:-translate-y-0.5 flex items-center justify-between gap-2.5 h-20"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="px-2 py-2.5 rounded-xl bg-[#09090d] border border-red-900/60 group-hover:border-red-500/70 shrink-0 flex items-center justify-center">
              <span dir="ltr" className="font-black text-xs tracking-tight leading-none">
                <span className="text-white">EGY</span>
                <span className="text-[#ef4444]">FLIX</span>
              </span>
            </div>

            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-white group-hover:text-red-200 transition-colors truncate flex items-center gap-1">
                منصة EGYFLIX
              </span>
              <span className="text-[11px] text-zinc-300 truncate">
                أفلام ومسلسلات أجنبية وانميشن
              </span>
            </div>
          </div>
          <ArrowUpLeft className="w-4 h-4 text-red-400 shrink-0 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </a>
      </div>
    </section>
  );
};
