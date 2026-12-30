import React from 'react';
import { AudioLines, Music2, Share2, SlidersHorizontal } from 'lucide-react';
import type { CreatorProfile, Drop, ReactionKey } from '../types';
import { DropCard } from '../components/DropCard';
import { copyToClipboard, formatNumber } from '../utils/song';

interface ProfileViewProps {
  creator: CreatorProfile;
  allCreators: CreatorProfile[];
  drops: Drop[];
  playingDropId: string | null;
  onSelectCreator: (handle: string) => void;
  onOpenSendModal: () => void;
  onOpenDashboard: () => void;
  onTogglePlay: (drop: Drop) => void;
  onReact: (dropId: string, emoji: ReactionKey) => void;
  onReport: (dropId: string) => void;
  onExport: (dropId: string) => void;
  onNotify: (msg: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  creator,
  allCreators,
  drops,
  playingDropId,
  onSelectCreator,
  onOpenSendModal,
  onOpenDashboard,
  onTogglePlay,
  onReact,
  onReport,
  onExport,
  onNotify,
}) => {
  const visibleDrops = drops
    .filter((d) => !d.hidden)
    .sort((a, b) => {
      const aRank = a.featured24h ? 2 : a.pinned ? 1 : 0;
      const bRank = b.featured24h ? 2 : b.pinned ? 1 : 0;
      if (aRank !== bRank) return bRank - aRank;
      return b.createdAtTs - a.createdAtTs;
    });

  const totalDropsCount = creator.baseDropsCount + drops.length;

  const handleCopyProfileLink = async () => {
    await copyToClipboard(`https://songdrop.app/${creator.handle}`);
    onNotify(`تم نسخ رابط @${creator.handle}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-5 lg:px-10 py-8 lg:py-12 pb-28 lg:pb-16">
      {/* Subtle creator switcher */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 border-b border-white/10">
        <span className="text-xs text-on-surface-variant shrink-0">صفحات المبدعين:</span>
        {allCreators.map((c) => (
          <button
            key={c.handle}
            type="button"
            onClick={() => onSelectCreator(c.handle)}
            dir="ltr"
            className={`px-3 py-1 rounded-full font-editorial text-[13px] border transition-colors shrink-0 cursor-pointer ${
              c.handle === creator.handle
                ? 'bg-primary text-on-primary border-primary'
                : 'bg-white/5 border-white/10 text-on-surface-variant hover:text-on-surface'
            }`}
          >
            @{c.handle}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Right Column (RTL Start): Creator Profile Card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <section className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 sm:p-7 flex flex-col items-center text-center gap-4">
            <div className="w-18 h-18 rounded-full bg-white/5 backdrop-blur-2xl border border-white/15 flex items-center justify-center">
              <span className="font-editorial text-3xl text-on-surface" dir="ltr">
                {creator.initial}
              </span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <h1 className="text-2xl font-semibold text-on-surface">
                {creator.displayName}
              </h1>
              <p className="font-editorial text-[14px] text-on-surface-variant tabular-nums" dir="ltr">
                @{creator.handle} \\ {formatNumber(totalDropsCount)} Drops
              </p>
              <p className="text-xs text-on-surface-variant mt-1 max-w-xs">
                {creator.bio}
              </p>
            </div>

            {/* Mood Note */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container border border-white/10 text-on-surface mt-1">
              <AudioLines className="w-4 h-4 text-tertiary shrink-0" aria-hidden="true" />
              <span className="text-xs">{creator.moodNote}</span>
            </div>

            {/* Actions */}
            <div className="w-full flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={onOpenSendModal}
                className="w-full inline-flex items-center justify-center gap-2 bg-primary text-on-primary rounded-full px-6 py-3 text-sm font-medium hover:opacity-90 active:scale-[0.99] transition-all cursor-pointer"
              >
                <Music2 className="w-4 h-4" aria-hidden="true" />
                <span>Drop أغنية</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyProfileLink}
                  className="inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-on-surface hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>نسخ الرابط</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="inline-flex items-center justify-center gap-1.5 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-on-surface-variant hover:text-on-surface hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>إدارة الصفحة</span>
                </button>
              </div>
            </div>
          </section>
        </aside>

        {/* Left Column: Public Wall of Drops */}
        <main className="lg:col-span-8 flex flex-col gap-4">
          <div className="flex items-center justify-between border-y border-white/10 py-2.5">
            <span className="text-xs font-medium text-on-surface">حائط الإهداءات</span>
            <span className="font-editorial text-[13px] text-on-surface-variant tabular-nums" dir="ltr">
              WALL \\ {String(visibleDrops.length).padStart(2, '0')}
            </span>
          </div>

          {visibleDrops.length === 0 ? (
            <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-10 text-center flex flex-col items-center gap-3">
              <Music2 className="w-7 h-7 text-on-surface-variant" aria-hidden="true" />
              <p className="text-base text-on-surface">لا توجد إهداءات ظاهرة بعد</p>
              <p className="text-sm text-on-surface-variant">
                كن أول من يهدي {creator.displayName.split(' ')[0]} أغنية اليوم.
              </p>
              <button
                type="button"
                onClick={onOpenSendModal}
                className="mt-2 px-6 py-2.5 rounded-full bg-primary text-on-primary text-sm font-medium hover:opacity-90 cursor-pointer"
              >
                Drop أغنية
              </button>
            </div>
          ) : (
            visibleDrops.map((drop) => (
              <DropCard
                key={drop.id}
                drop={drop}
                creatorDisplayName={creator.displayName}
                vinylTheme={creator.vinylTheme}
                isPlaying={playingDropId === drop.id}
                variant="profile"
                onTogglePlay={onTogglePlay}
                onReact={onReact}
                onReport={onReport}
                onExport={onExport}
              />
            ))
          )}
        </main>
      </div>

      {/* Compact Sticky Bottom CTA on Mobile Only */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-surface/85 backdrop-blur-xl border-t border-white/10 px-5 py-3">
        <div className="max-w-md mx-auto">
          <button
            type="button"
            onClick={onOpenSendModal}
            className="w-full inline-flex items-center justify-center gap-2 bg-primary text-on-primary rounded-full px-6 py-3 text-sm font-medium hover:opacity-90 active:scale-[0.99] transition-all cursor-pointer"
          >
            <Music2 className="w-4 h-4" aria-hidden="true" />
            <span>Drop أغنية</span>
          </button>
        </div>
      </div>
    </div>
  );
};
