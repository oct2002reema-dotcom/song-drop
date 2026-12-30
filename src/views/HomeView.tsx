import React, { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import type { CreatorProfile, Drop, LegalKey, ReactionKey } from '../types';
import { DropCard } from '../components/DropCard';
import { sanitizeHandle } from '../utils/song';

interface HomeViewProps {
  creators: Record<string, CreatorProfile>;
  featuredDrops: Drop[];
  playingDropId: string | null;
  onCreateLink: () => void;
  onOpenCreator: (handle: string) => void;
  onTogglePlay: (drop: Drop) => void;
  onReact: (dropId: string, emoji: ReactionKey) => void;
  onExport: (dropId: string) => void;
  onOpenLegal: (key: LegalKey) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  creators,
  featuredDrops,
  playingDropId,
  onCreateLink,
  onOpenCreator,
  onTogglePlay,
  onReact,
  onExport,
  onOpenLegal,
}) => {
  const [searchValue, setSearchValue] = useState('');
  const [searchFeedback, setSearchFeedback] = useState<{
    message: string;
    handle?: string;
  } | null>(null);

  const creatorList = Object.values(creators);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeHandle(searchValue);
    if (!cleaned) {
      setSearchFeedback({ message: 'اكتب اسم مستخدم مثل noura للانتقال.' });
      return;
    }
    if (creators[cleaned]) {
      setSearchFeedback({ message: 'صفحة المبدع جاهزة:', handle: cleaned });
      onOpenCreator(cleaned);
    } else {
      setSearchFeedback({
        message: 'اسم المستخدم متاح — يمكنك إنشاء صفحته الآن:',
        handle: cleaned,
      });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-5 lg:px-10 py-10 lg:py-16 flex flex-col gap-12">
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
        {/* Right Column (RTL Start): Editorial Poster Hero */}
        <section className="lg:col-span-6 flex flex-col items-start gap-6 lg:sticky lg:top-24">
          <div className="flex items-center gap-2 text-on-surface-variant">
            <span
              className="font-editorial text-[13px] tracking-widest uppercase"
              dir="ltr"
            >
              BIO LINK EDITION
            </span>
            <span className="font-editorial text-[13px]" dir="ltr">
              \\
            </span>
            <span className="text-xs">تيك توك وإكس</span>
          </div>

          <h1 className="text-[32px] sm:text-[42px] lg:text-[46px] font-semibold text-on-surface text-balance leading-[1.35]">
            خذ رابطك الشخصي واستقبل{' '}
            <span className="relative inline-block px-2 mx-0.5">
              <span className="relative z-10">أغاني</span>
              <svg
                className="pointer-events-none absolute -inset-x-2 -inset-y-1 w-[calc(100%+16px)] h-[calc(100%+8px)]"
                viewBox="0 0 120 52"
                fill="none"
                aria-hidden="true"
              >
                <ellipse
                  cx="60"
                  cy="26"
                  rx="56"
                  ry="21"
                  stroke="#D4D4D8"
                  strokeWidth="1.25"
                  transform="rotate(-3 60 26)"
                />
              </svg>
            </span>{' '}
            وكلام من القلب
          </h1>

          <p className="text-[15px] sm:text-base text-on-surface-variant text-pretty max-w-lg leading-relaxed">
            شارك رابطك في البايو، وخَلّ أصحابك ومتابعينك يهدونك مقاطع من سبوتيفاي ويوتيوب وأبل ميوزك مع رسالة مجهولة أو تلميح لطيف.
          </p>

          {/* Primary CTA + Quick @username Search */}
          <div className="w-full max-w-md flex flex-col gap-4 pt-1">
            <button
              type="button"
              onClick={onCreateLink}
              className="w-full inline-flex items-center justify-center gap-2 bg-primary text-on-primary rounded-full px-6 py-3.5 text-sm font-medium transition-opacity hover:opacity-90 active:scale-[0.99] cursor-pointer"
            >
              <span>أنشئ رابطك مجاناً</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <form onSubmit={handleSearch} className="w-full">
              <label htmlFor="creatorSearchInput" className="sr-only">
                ابحث عن حساب @username
              </label>
              <div className="relative flex items-center">
                <Search
                  className="w-4 h-4 absolute right-4 text-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="creatorSearchInput"
                  type="search"
                  dir="ltr"
                  value={searchValue}
                  onChange={(e) => {
                    setSearchValue(e.target.value);
                    if (searchFeedback) setSearchFeedback(null);
                  }}
                  placeholder="@username — ابحث عن صفحة شخص"
                  className="w-full bg-white/5 backdrop-blur-2xl border border-white/10 rounded-full pr-11 pl-20 py-3 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-tertiary"
                />
                <button
                  type="submit"
                  className="absolute left-1.5 px-4 py-1.5 rounded-full bg-secondary text-on-secondary text-xs font-medium hover:bg-white/15 transition-colors cursor-pointer"
                >
                  زيارة
                </button>
              </div>
              {searchFeedback && (
                <div className="mt-2 px-1 text-xs text-on-surface-variant flex items-center gap-1.5 flex-wrap">
                  <span>{searchFeedback.message}</span>
                  {searchFeedback.handle && (
                    <button
                      type="button"
                      onClick={() => onOpenCreator(searchFeedback.handle!)}
                      dir="ltr"
                      className="text-on-surface underline hover:opacity-80 cursor-pointer font-editorial text-sm"
                    >
                      @{searchFeedback.handle}
                    </button>
                  )}
                </div>
              )}
            </form>

            {/* Quick active creators */}
            <div className="flex items-center gap-2 flex-wrap pt-1">
              <span className="text-xs text-on-surface-variant">حسابات نشطة:</span>
              {creatorList.map((c) => (
                <button
                  key={c.handle}
                  type="button"
                  onClick={() => onOpenCreator(c.handle)}
                  dir="ltr"
                  className="px-3 py-1 rounded-full bg-white/5 border border-white/10 font-editorial text-[13px] text-on-surface hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                >
                  @{c.handle}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Left Column: Featured 24H Drops */}
        <section className="lg:col-span-6 flex flex-col gap-5" aria-label="أبرز الإهداءات">
          <div className="flex items-center justify-between text-on-surface-variant border-y border-white/10 py-2.5">
            <span className="text-xs font-medium text-on-surface">أبرز الإهداءات</span>
            <span className="font-editorial text-[13px]" dir="ltr">
              FEATURED 24H \\ LIVE
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {featuredDrops.map((drop) => {
              const creator = creators[drop.creatorHandle];
              return (
                <DropCard
                  key={drop.id}
                  drop={drop}
                  creatorDisplayName={creator?.displayName || drop.creatorHandle}
                  vinylTheme={creator?.vinylTheme || 'classic'}
                  isPlaying={playingDropId === drop.id}
                  variant="home"
                  onTogglePlay={onTogglePlay}
                  onReact={onReact}
                  onExport={onExport}
                  onOpenCreator={onOpenCreator}
                />
              );
            })}
          </div>
        </section>
      </main>

      {/* Legal Footer */}
      <footer className="pt-6 pb-4 border-t border-white/10 flex flex-col gap-2.5 text-center">
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-on-surface-variant">
          <button
            type="button"
            onClick={() => onOpenLegal('terms')}
            className="hover:text-on-surface transition-colors cursor-pointer"
          >
            الشروط والأحكام
          </button>
          <span className="font-editorial" dir="ltr">\\</span>
          <button
            type="button"
            onClick={() => onOpenLegal('privacy')}
            className="hover:text-on-surface transition-colors cursor-pointer"
          >
            سياسة الخصوصية
          </button>
          <span className="font-editorial" dir="ltr">\\</span>
          <button
            type="button"
            onClick={() => onOpenLegal('refund')}
            className="hover:text-on-surface transition-colors cursor-pointer"
          >
            الاسترجاع والإلغاء
          </button>
          <span className="font-editorial" dir="ltr">\\</span>
          <button
            type="button"
            onClick={() => onOpenLegal('contact')}
            className="hover:text-on-surface transition-colors cursor-pointer"
          >
            تواصل معنا
          </button>
        </div>
        <p className="font-editorial text-[13px] text-on-surface-variant" dir="ltr">
          SongDrop® — 2026 \\ Made for Bio Links
        </p>
      </footer>
    </div>
  );
};
