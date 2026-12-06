import React, { useState } from 'react';
import { Search, Shield, LogOut, Menu, X, ArrowUpLeft } from 'lucide-react';
import { EgyTurkLogo } from './EgyTurkLogo';

const SISTER_SITES = [
  {
    id: 'kubemovie',
    url: 'https://kube-movie.mmmi10na1010.workers.dev/',
    first: 'KuBe',
    second: 'Movie',
    secondClass: 'text-[#D4A373]',
    labelAr: 'عربي وأجنبي',
    title: 'منصة كيوبي موفي KuBe Movie - أفلام ومسلسلات عربية وأجنبية'
  },
  {
    id: 'egyflix',
    url: 'https://egyflix.mmmi10na1010.workers.dev/',
    first: 'EGY',
    second: 'FLIX',
    secondClass: 'text-[#ef4444]',
    labelAr: 'أجنبي',
    title: 'منصة ايجي فليكس EGYFLIX - أفلام ومسلسلات أجنبية وانميشن'
  },
  {
    id: 'egyanime',
    url: 'https://egy-anime.mmmi10na1010.workers.dev/',
    first: 'Egy',
    second: 'Anime',
    secondClass: 'text-neutral-200',
    labelAr: 'أنمي',
    title: 'منصة ايجي أنمي EgyAnime - مسلسلات وأفلام الأنمي المترجمة'
  }
];

interface NavbarProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  isAdmin: boolean;
  hideAdminBar?: boolean;
  onOpenAdminLogin: () => void;
  onOpenAdminDashboard: () => void;
  onAdminLogout: () => void;
  myListCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  isAdmin,
  hideAdminBar = false,
  onOpenAdminLogin,
  onOpenAdminDashboard,
  onAdminLogout,
  myListCount
}) => {
  const [showSearchInput, setShowSearchInput] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  React.useEffect(() => {
    setMobileMenuOpen(false);
  }, [activeTab, hideAdminBar]);

  const navLinks = [
    { id: 'home', label: 'الرئيسية' },
    { id: 'drama', label: 'دراما تركية' },
    { id: 'action', label: 'أكشن وإثارة' },
    { id: 'historical', label: 'تاريخية' },
    { id: 'movies', label: 'أفلام تركية' },
    { id: 'series', label: 'مسلسلات تركية' },
    { id: 'mylist', label: `قائمتي${myListCount > 0 ? ` (${myListCount})` : ''}` }
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#060608]/95 backdrop-blur-md border-b border-zinc-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 shrink-0">
          <EgyTurkLogo size="md" onClick={() => onSelectTab('home')} />
        </div>

        <nav className="hidden lg:flex items-center gap-3.5 xl:gap-4 text-sm font-semibold">
          {navLinks.map((link) => {
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => onSelectTab(link.id)}
                className={`transition-colors whitespace-nowrap py-1 relative ${
                  isActive
                    ? 'text-white font-bold'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute -bottom-1 inset-x-0 h-0.5 bg-gradient-to-l from-[#dc2626] to-[#881337] rounded-full" />
                )}
              </button>
            );
          })}

          <span className="h-5 w-px bg-zinc-800 mx-0.5" aria-hidden="true" />

          <div className="flex items-center gap-1.5">
            {SISTER_SITES.map((site) => (
              <a
                key={site.id}
                href={site.url}
                rel="noopener"
                title={site.title}
                className="group flex items-center gap-1 px-2 py-1 rounded-lg bg-[#14141c] border border-[#881337]/60 hover:border-red-500/80 transition-all whitespace-nowrap"
              >
                <span dir="ltr" className="font-black text-[11px] tracking-tight leading-none flex items-center">
                  <span className="text-white">{site.first}</span>
                  <span className={`${site.secondClass} ml-0.5`}>{site.second}</span>
                </span>
                <span className="hidden xl:inline text-[10px] font-bold text-zinc-300 group-hover:text-white">
                  {site.labelAr}
                </span>
              </a>
            ))}
          </div>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <a
            href={SISTER_SITES[1].url}
            rel="noopener"
            title={SISTER_SITES[1].title}
            className="lg:hidden flex items-center gap-1 px-2 py-1 rounded-lg bg-[#160a10] border border-[#881337]/70 hover:border-red-500 text-[11px] transition-colors whitespace-nowrap"
          >
            <span dir="ltr" className="font-black leading-none">
              <span className="text-white">EGY</span>
              <span className="text-[#ef4444]">FLIX</span>
            </span>
            <ArrowUpLeft className="w-3 h-3 text-red-400" />
          </a>

          <div className="relative flex items-center">
            {showSearchInput ? (
              <div className="flex items-center bg-[#14141c] border border-[#9F1239]/60 rounded-lg px-3 py-1.5 w-44 sm:w-60 transition-all">
                <Search className="w-4 h-4 text-rose-400 ml-2 shrink-0" />
                <input
                  type="text"
                  placeholder="ابحث عن مسلسل أو فيلم تركي أو حلقة..."
                  value={searchQuery}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.includes('@#')) {
                      onSearchChange('');
                      setShowSearchInput(false);
                      if (isAdmin) {
                        onOpenAdminDashboard();
                      } else {
                        onOpenAdminLogin();
                      }
                      return;
                    }
                    onSearchChange(val);
                  }}
                  autoFocus
                  className="bg-transparent text-xs text-white placeholder-zinc-400 focus:outline-none w-full"
                />
                <button
                  onClick={() => {
                    setShowSearchInput(false);
                    onSearchChange('');
                  }}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowSearchInput(true)}
                className="p-2 text-zinc-300 hover:text-white hover:bg-zinc-800/70 rounded-lg transition-colors"
                title="بحث"
              >
                <Search className="w-5 h-5" />
              </button>
            )}
          </div>

          {isAdmin && !hideAdminBar && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={onOpenAdminDashboard}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#881337] hover:bg-[#9F1239] text-white text-xs font-semibold shadow-sm transition-colors whitespace-nowrap"
                title="لوحة التحكم الإدارية"
              >
                <Shield className="w-3.5 h-3.5 text-rose-200" />
                <span className="hidden sm:inline">لوحة الإدارة</span>
              </button>
              <button
                onClick={onAdminLogout}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-zinc-800/70 transition-colors"
                title="تسجيل الخروج من الإدارة"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-zinc-300 hover:text-white rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0c0c12] border-b border-zinc-800 px-4 py-3 space-y-1.5">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => {
                onSelectTab(link.id);
                setMobileMenuOpen(false);
              }}
              className={`block w-full text-right px-3 py-2 rounded-lg text-sm font-medium ${
                activeTab === link.id
                  ? 'bg-red-950/60 text-red-300 border border-red-800/50'
                  : 'text-zinc-300 hover:bg-[#14141c]'
              }`}
            >
              {link.label}
            </button>
          ))}

          <div className="pt-2 mt-2 border-t border-zinc-800/80 grid grid-cols-3 gap-2">
            {SISTER_SITES.map((site) => (
              <a
                key={site.id}
                href={site.url}
                rel="noopener"
                title={site.title}
                className="flex flex-col items-center justify-center px-2 py-2 rounded-lg bg-[#14141c] border border-[#881337]/60 text-center"
              >
                <span dir="ltr" className="font-black text-xs leading-none">
                  <span className="text-white">{site.first}</span>
                  <span className={`${site.secondClass} ml-0.5`}>{site.second}</span>
                </span>
                <span className="text-[10px] text-zinc-300 mt-1">{site.labelAr}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
