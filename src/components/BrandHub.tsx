import React from 'react';
import { Tv, Film, Clapperboard, Crown, Flame, ArrowUpLeft } from 'lucide-react';
import { CategoryId, CATEGORIES_ORDERED } from '../types';

const SISTER_PORTALS = [
  {
    id: 'kubemovie',
    url: 'https://kube-movie.mmmi10na1010.workers.dev/',
    first: 'KuBe',
    second: 'Movie',
    secondClass: 'text-[#D4A373]',
    titleAr: 'منصة KuBe Movie',
    descAr: 'أفلام ومسلسلات عربية وأجنبية'
  },
  {
    id: 'egyflix',
    url: 'https://egyflix.mmmi10na1010.workers.dev/',
    first: 'EGY',
    second: 'FLIX',
    secondClass: 'text-[#ef4444]',
    titleAr: 'منصة EGYFLIX',
    descAr: 'أفلام ومسلسلات أجنبية وأنيميشن'
  },
  {
    id: 'egyanime',
    url: 'https://egy-anime.mmmi10na1010.workers.dev/',
    first: 'Egy',
    second: 'Anime',
    secondClass: 'text-neutral-200',
    titleAr: 'منصة EgyAnime',
    descAr: 'مسلسلات وأفلام الأنمي المترجمة'
  }
];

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
    <section className="max-w-7xl mx-auto px-4 md:px-8 py-5 space-y-3.5">
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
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
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {SISTER_PORTALS.map((portal) => (
          <a
            key={portal.id}
            href={portal.url}
            rel="noopener"
            title={`الانتقال إلى ${portal.titleAr} - ${portal.descAr}`}
            className="group relative cursor-pointer rounded-xl p-3.5 bg-gradient-to-l from-[#1c0911] via-[#130b14] to-[#0c0c11] border border-[#881337]/70 hover:border-red-500/80 shadow-md hover:shadow-[0_4px_20px_rgba(229,9,20,0.2)] transition-all duration-200 hover:-translate-y-0.5 flex items-center justify-between gap-2.5 h-20"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="px-2.5 py-2.5 rounded-xl bg-[#09090d] border border-red-900/60 group-hover:border-red-500/70 shrink-0 flex items-center justify-center">
                <span dir="ltr" className="font-black text-xs tracking-tight leading-none">
                  <span className="text-white">{portal.first}</span>
                  <span className={`${portal.secondClass} ml-0.5`}>{portal.second}</span>
                </span>
              </div>

              <div className="flex flex-col min-w-0">
                <span className="text-sm font-bold text-white group-hover:text-red-200 transition-colors truncate">
                  {portal.titleAr}
                </span>
                <span className="text-[11px] text-zinc-300 truncate">
                  {portal.descAr}
                </span>
              </div>
            </div>
            <ArrowUpLeft className="w-4 h-4 text-red-400 shrink-0 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
        ))}
      </div>
    </section>
  );
};
